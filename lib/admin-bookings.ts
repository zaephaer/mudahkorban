import type { Prisma, StatusTempahan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STATUS_LABEL } from "@/lib/booking-status";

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
