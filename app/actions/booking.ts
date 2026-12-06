"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { parseBookingInput, type BookingInput } from "@/lib/booking-input";

type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

function unauthorized(): ActionResult<never> {
  return { ok: false, error: { code: "UNAUTHORIZED", message: "Sila log masuk dahulu." } };
}

export async function listPakej(tahunProgram: string) {
  const pakej = await prisma.pakej.findMany({
    where: { aktif: true, tahunProgram },
    orderBy: { harga: "desc" },
  });
  return { ok: true, data: pakej } as const;
}

export type CreateBookingInput = BookingInput;

export async function createBooking(rawInput: CreateBookingInput): Promise<
  ActionResult<{ bookingId: string; noTempahan: string; jumlahHarga: number }>
> {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  // Server actions are public endpoints: the client form's limits can be bypassed, so the
  // payload is re-validated here before it touches the DB.
  const parsed = parseBookingInput(rawInput);
  if (!parsed.ok) {
    return { ok: false, error: { code: "INVALID_INPUT", message: parsed.message } };
  }
  const input = parsed.value;

  const pakej = await prisma.pakej.findUnique({ where: { id: input.pakejId } });
  if (!pakej || !pakej.aktif) {
    return { ok: false, error: { code: "PAKEJ_NOT_FOUND", message: "Pakej tidak dijumpai." } };
  }

  const jumlahHarga = Number(pakej.harga) * input.jumlahBahagian;
  const userId = session.user.id;

  const result = await prisma.$transaction(async (tx) => {
    const year = new Date().getFullYear();
    const countThisYear = await tx.booking.count({
      where: { noTempahan: { startsWith: `KB${year}-` } },
    });
    const noTempahan = `KB${year}-${String(countThisYear + 1).padStart(6, "0")}`;

    const booking = await tx.booking.create({
      data: {
        noTempahan,
        userId,
        pakejId: pakej.id,
        tahunProgram: pakej.tahunProgram,
        jumlahBahagian: input.jumlahBahagian,
        jumlahHarga,
        pilihanAgihan: input.pilihanAgihan,
        peserta: {
          create: input.peserta.map((p) => ({
            namaPeserta: p.namaPeserta,
            untukSiapa: p.untukSiapa,
            niatKorban: p.niatKorban,
          })),
        },
      },
    });

    await allocateBahagian(tx, pakej.id, booking.id, input.jumlahBahagian);

    await tx.payment.create({
      data: {
        bookingId: booking.id,
        kaedahBayaran: "FPX",
        jumlah: jumlahHarga,
        status: "PENDING",
      },
    });

    return booking;
  });

  return {
    ok: true,
    data: { bookingId: result.id, noTempahan: result.noTempahan, jumlahHarga },
  };
}

// Fills open Ternakan slots for this pakej first, opening new ones on overflow —
// per the schema's WBS 1.2 assumption (Q3).
// Capacity is claimed with a compare-and-set on bahagianTerjual: if a concurrent booking
// changed the slot after we read it, the update matches 0 rows and we re-read instead of
// over-selling.
async function allocateBahagian(
  tx: Prisma.TransactionClient,
  pakejId: string,
  bookingId: string,
  bahagianDiperlukan: number,
) {
  let baki = bahagianDiperlukan;
  let retries = 0;

  while (baki > 0) {
    let slot = await tx.ternakan.findFirst({
      where: { pakejId, status: "DIBUKA" },
      orderBy: { createdAt: "asc" },
    });

    if (!slot) {
      slot = await tx.ternakan.create({
        data: { pakejId, status: "DIBUKA" },
      });
    }

    const ambil = Math.min(slot.bahagianMaksimum - slot.bahagianTerjual, baki);

    if (ambil <= 0) {
      // Slot is actually full but still marked open — close it and look again.
      await tx.ternakan.update({ where: { id: slot.id }, data: { status: "PENUH" } });
      continue;
    }

    const claimed = await tx.ternakan.updateMany({
      where: { id: slot.id, status: "DIBUKA", bahagianTerjual: slot.bahagianTerjual },
      data: { bahagianTerjual: { increment: ambil } },
    });
    if (claimed.count === 0) {
      if (++retries > 10) {
        throw new Error("Gagal memperuntukkan bahagian — sila cuba lagi.");
      }
      continue;
    }

    await tx.peruntukanBahagian.create({
      data: { bookingId, ternakanId: slot.id, bilanganBahagian: ambil },
    });

    await tx.ternakan.updateMany({
      where: { id: slot.id, bahagianTerjual: { gte: slot.bahagianMaksimum } },
      data: { status: "PENUH" },
    });

    baki -= ambil;
  }
}

export async function getBooking(bookingId: string) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId: session.user.id },
    include: { pakej: true, peserta: true, payments: true },
  });
  if (!booking) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Tempahan tidak dijumpai." } } as const;
  }
  return { ok: true, data: booking } as const;
}

export async function listMyBookings() {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { pakej: true },
    orderBy: { createdAt: "desc" },
  });
  return { ok: true, data: bookings } as const;
}

// Stub: no payment gateway chosen yet (B1, docs/API_CONTRACT.md §5) — mark success immediately.
export async function initiatePayment(bookingId: string) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  if (typeof bookingId !== "string" || !bookingId) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Tempahan tidak dijumpai." } } as const;
  }

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId: session.user.id },
    select: { id: true, status: true },
  });
  if (!booking) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Tempahan tidak dijumpai." } } as const;
  }
  // Payment only ever moves a booking out of DITERIMA. Without this, calling the action on a
  // cancelled or later-stage booking would drag it back to BAYARAN_DITERIMA after its
  // bahagian had already been released.
  if (booking.status !== "DITERIMA") {
    return {
      ok: false,
      error: { code: "INVALID_STATUS", message: "Tempahan ini tidak lagi menunggu bayaran." },
    } as const;
  }

  const paid = await prisma.$transaction(async (tx) => {
    // Compare-and-set: a concurrent cancel or second payment call between the read above
    // and this update matches 0 rows instead of overwriting the newer status.
    const moved = await tx.booking.updateMany({
      where: { id: booking.id, userId: session.user.id, status: "DITERIMA" },
      data: { status: "BAYARAN_DITERIMA" },
    });
    if (moved.count === 0) return false;

    await tx.payment.updateMany({
      where: { bookingId: booking.id, status: "PENDING" },
      data: { status: "BERJAYA", rujukanPembayaran: `STUB-${Date.now()}` },
    });
    return true;
  });
  if (!paid) {
    return {
      ok: false,
      error: { code: "CONFLICT", message: "Status tempahan baru sahaja berubah. Sila muat semula halaman." },
    } as const;
  }

  await sendBookingConfirmationEmail(bookingId);

  return { ok: true, data: { bookingId } } as const;
}

// Stub: no email provider wired up yet — log what a real Resend call would send.
// Deliberately NOT exported: every export of a "use server" file is a public endpoint, and
// this takes any bookingId without an ownership check.
async function sendBookingConfirmationEmail(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { user: true, pakej: true },
  });
  if (!booking) return { ok: false, error: { code: "NOT_FOUND", message: "Tempahan tidak dijumpai." } } as const;

  console.log("[EMAIL STUB] Pengesahan tempahan", {
    to: booking.user.emel,
    noTempahan: booking.noTempahan,
    namaGred: booking.pakej.namaGred,
    jumlahBahagian: booking.jumlahBahagian,
    jumlahHarga: booking.jumlahHarga.toString(),
  });

  return { ok: true, data: null } as const;
}
