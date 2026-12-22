import type { Prisma, StatusTempahan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STATUS_LABEL } from "@/lib/booking-status";
import { jumlahKumpulan } from "@/lib/ringkasan-tempahan";

export const PAGE_SIZE = 25;

const STATUS_VALUES = Object.keys(STATUS_LABEL) as StatusTempahan[];

export interface BookingListParams {
  q?: string;
  status?: string;
  page?: number;
}

/** Callers must have passed requireAdmin() first. */
export async function listBookings({ q, status, page = 1 }: BookingListParams) {
  const where: Prisma.BookingWhereInput = {};

  const term = q?.trim();
  if (term) {
    where.OR = [
      { noTempahan: { contains: term, mode: "insensitive" } },
      { user: { namaPenuh: { contains: term, mode: "insensitive" } } },
      { user: { emel: { contains: term, mode: "insensitive" } } },
    ];
  }
  if (status && (STATUS_VALUES as string[]).includes(status)) {
    where.status = status as StatusTempahan;
  }

  const safePage = Math.max(1, Math.floor(page) || 1);
  const [total, rows] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      include: {
        user: { select: { namaPenuh: true, emel: true } },
        pakej: { select: { namaGred: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (safePage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return { rows, total, page: safePage, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/**
 * Totals across every customer for one program year, overall and per grade. Independent of the
 * ledger's search and status filter. Callers must have passed requireAdmin() first.
 */
export async function ringkasanSemuaTempahan(tahunProgram: string) {
  const [pakej, kumpulan] = await Promise.all([
    prisma.pakej.findMany({
      where: { tahunProgram },
      select: { id: true, namaGred: true },
      orderBy: { harga: "asc" },
    }),
    prisma.booking.groupBy({
      by: ["pakejId", "jenisTempahan", "status"],
      where: { pakej: { tahunProgram } },
      _count: { _all: true },
      _sum: { jumlahBahagian: true, jumlahHarga: true },
    }),
  ]);
  const baris = kumpulan.map((k) => ({
    pakejId: k.pakejId,
    jenisTempahan: k.jenisTempahan,
    status: k.status,
    bilangan: k._count._all,
    jumlahBahagian: k._sum.jumlahBahagian ?? 0,
    jumlahHarga: Number(k._sum.jumlahHarga ?? 0),
  }));

  return {
    tahunProgram,
    jumlah: jumlahKumpulan(baris),
    ikutGred: pakej.map((p) => ({
      pakejId: p.id,
      namaGred: p.namaGred,
      ...jumlahKumpulan(baris.filter((b) => b.pakejId === p.id)),
    })),
  };
}

/** Callers must have passed requireAdmin() first. */
export async function getBookingDetail(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: { select: { namaPenuh: true, emel: true, noTelefon: true } },
      pakej: true,
      peserta: true,
      payments: true,
      peruntukan: { include: { ternakan: true } },
    },
  });
  if (!booking) return null;

  const audit = await prisma.auditLog.findMany({
    where: { entityType: "Booking", entityId: bookingId },
    orderBy: { createdAt: "desc" },
  });

  return { booking, audit };
}
