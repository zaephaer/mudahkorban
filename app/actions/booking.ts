"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma, Ternakan } from "@prisma/client";
import { parseBookingInput, type BookingInput } from "@/lib/booking-input";
import { BAHAGIAN_SEEKOR, kiraJumlahHarga } from "@/lib/harga";

type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

function unauthorized(): ActionResult<never> {
  return { ok: false, error: { code: "UNAUTHORIZED", message: "Sila log masuk dahulu." } };
}

function jualanDitutup(): ActionResult<never> {
  return {
    ok: false,
    error: { code: "JUALAN_DITUTUP", message: "Jualan gred ini telah ditutup. Sila pilih gred lain." },
  };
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
  if (!pakej) {
    return { ok: false, error: { code: "PAKEJ_NOT_FOUND", message: "Pakej tidak dijumpai." } };
  }
  if (!pakej.aktif) return jualanDitutup();

  const jumlahHarga = kiraJumlahHarga(
    input.jenisTempahan,
    Number(pakej.harga),
    pakej.hargaEkor === null ? null : Number(pakej.hargaEkor),
    input.jumlahBahagian,
  );
  if (jumlahHarga === null) {
    // Only a Seekor booking on a grade without hargaEkor prices to null.
    return {
      ok: false,
      error: { code: "SEEKOR_TIDAK_DITAWARKAN", message: "Tempahan seekor tidak ditawarkan bagi gred ini." },
    };
  }
  const userId = session.user.id;

  let result;
  try {
    // Any throw inside the callback (stock exhausted, CAS retries used up, DB error) rolls
    // back the whole booking: no booking, peserta, allocation or payment row survives.
    result = await prisma.$transaction(async (tx) => {
      // The admin may have closed this grade since the read above.
      const terkini = await tx.pakej.findUniqueOrThrow({ where: { id: pakej.id }, select: { aktif: true } });
      if (!terkini.aktif) throw new JualanDitutupError();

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
          jenisTempahan: input.jenisTempahan,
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

      if (input.jenisTempahan === "SEEKOR") {
        await allocateSeekor(tx, pakej.id, booking.id);
      } else {
        await allocateBahagian(tx, pakej.id, booking.id, input.jumlahBahagian);
      }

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
  } catch (err) {
    if (err instanceof JualanDitutupError) return jualanDitutup();
    if (err instanceof StokHabisError) {
      return {
        ok: false,
        error: {
          code: "STOK_HABIS",
          message:
            input.jenisTempahan === "SEEKOR"
              ? "Maaf, tiada lembu seekor yang masih tersedia bagi gred ini. Sila pilih gred lain."
              : "Maaf, stok tidak mencukupi untuk pilihan ini. Sila kurangkan bilangan bahagian atau pilih gred lain.",
        },
      };
    }
    console.error("[createBooking]", err);
    return { ok: false, error: { code: "SERVER_ERROR", message: "Ralat pelayan. Sila cuba lagi." } };
  }

  return {
    ok: true,
    data: { bookingId: result.id, noTempahan: result.noTempahan, jumlahHarga },
  };
}

// Thrown inside the booking transaction when the grade's stokEkor would be exceeded.
// Not exported (every export of a "use server" file is a public endpoint).
class StokHabisError extends Error {}
class JualanDitutupError extends Error {}

const MAX_CAS_RETRIES = 10;

// Opens a new lembu (Ternakan) for this pakej, counting it against stokEkor. One attempt:
// returns null when it loses the compare-and-set, so the CALLER re-scans for a slot with room
// (a concurrent booking may just have opened a lembu we should fill instead, D6) before
// trying to open again. Throws StokHabisError when stock is used up.
// The stock check and the compare-and-set use the SAME read of bilanganTernakan: the CAS
// only matches if no other transaction has opened a lembu since our read, so two concurrent
// bookings cannot both open the last lembu. Under READ COMMITTED a concurrent writer's
// uncommitted increment blocks our UPDATE until it commits; Postgres then re-checks the
// WHERE against the new value and matches 0 rows. Because our UPDATE only returns after the
// other transaction committed, the caller's next scan (a new statement, so a new snapshot)
// sees the lembu it opened.
// The CAS also matches the stokEkor we read, guarding the other direction: admin's
// setStokPakej CASes on bilanganTernakan, so if it lowers stock after our check, our update
// matches 0 rows and the next attempt re-checks against the new stock.
async function bukaLembu(tx: Prisma.TransactionClient, pakejId: string): Promise<Ternakan | null> {
  const pakej = await tx.pakej.findUniqueOrThrow({
    where: { id: pakejId },
    select: { stokEkor: true, bilanganTernakan: true },
  });
  const n = pakej.bilanganTernakan;
  if (pakej.stokEkor !== null && n >= pakej.stokEkor) {
    throw new StokHabisError();
  }

  const claimed = await tx.pakej.updateMany({
    where: { id: pakejId, bilanganTernakan: n, stokEkor: pakej.stokEkor },
    data: { bilanganTernakan: { increment: 1 } },
  });
  if (claimed.count !== 1) return null;
  return tx.ternakan.create({ data: { pakejId, status: "DIBUKA" } });
}

// Seekor = one whole lembu. Prefers an already-opened lembu with nothing sold (e.g. freed by
// a cancellation) so it does not consume stock; otherwise opens a new one via bukaLembu.
// The claim is a CAS on bahagianTerjual = 0, so a concurrent Bahagian or Seekor booking that
// touched the slot first makes ours match 0 rows and we look again. A lost bukaLembu CAS also
// sends us back to the scan. Both count against the same bounded retries; when they run out
// the booking fails (and rolls back) rather than opening a lembu without a fresh scan.
async function allocateSeekor(tx: Prisma.TransactionClient, pakejId: string, bookingId: string) {
  let ternakanId: string | null = null;

  for (let attempt = 0; attempt <= MAX_CAS_RETRIES && ternakanId === null; attempt++) {
    const slot = await tx.ternakan.findFirst({
      where: { pakejId, status: "DIBUKA", bahagianTerjual: 0 },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    if (slot) {
      const claimed = await tx.ternakan.updateMany({
        where: { id: slot.id, status: "DIBUKA", bahagianTerjual: 0 },
        data: { bahagianTerjual: BAHAGIAN_SEEKOR, status: "PENUH" },
      });
      if (claimed.count === 1) ternakanId = slot.id;
      continue;
    }

    const baru = await bukaLembu(tx, pakejId);
    if (baru) {
      // The new row is invisible to other transactions until we commit, so no CAS is needed.
      await tx.ternakan.update({
        where: { id: baru.id },
        data: { bahagianTerjual: BAHAGIAN_SEEKOR, status: "PENUH" },
      });
      ternakanId = baru.id;
    }
  }

  if (ternakanId === null) {
    throw new Error("Gagal memperuntukkan lembu seekor — sila cuba lagi.");
  }

  await tx.peruntukanBahagian.create({
    data: { bookingId, ternakanId, bilanganBahagian: BAHAGIAN_SEEKOR },
  });
}

// Fills open Ternakan slots for this pakej first, opening new ones on overflow —
// per the schema's WBS 1.2 assumption (Q3). Partly booked lembu are filled first (most sold,
// then oldest) so untouched lembu stay free for Seekor bookings (D6). New lembu are opened
// through bukaLembu, so stokEkor is enforced; if bukaLembu loses its CAS we scan again, since
// the winner's new lembu may have room for us.
// Capacity is claimed with a compare-and-set on bahagianTerjual: if a concurrent booking
// changed the slot after we read it, the update matches 0 rows and we re-read instead of
// over-selling. Lost slot claims and lost bukaLembu claims share one bounded retry budget.
async function allocateBahagian(
  tx: Prisma.TransactionClient,
  pakejId: string,
  bookingId: string,
  bahagianDiperlukan: number,
) {
  let baki = bahagianDiperlukan;
  let retries = 0;

  function cubaLagi() {
    if (++retries > MAX_CAS_RETRIES) {
      throw new Error("Gagal memperuntukkan bahagian — sila cuba lagi.");
    }
  }

  while (baki > 0) {
    let slot = await tx.ternakan.findFirst({
      where: { pakejId, status: "DIBUKA", bahagianTerjual: { lt: BAHAGIAN_SEEKOR } },
      orderBy: [{ bahagianTerjual: "desc" }, { createdAt: "asc" }],
    });

    if (!slot) {
      slot = await bukaLembu(tx, pakejId);
      if (!slot) {
        cubaLagi();
        continue;
      }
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
      cubaLagi();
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
    // Only what the customer pages show: the pakej row also holds stock counts (D7).
    include: { pakej: { select: { namaGred: true } }, peserta: true, payments: true },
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
    include: { pakej: { select: { namaGred: true } } },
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
