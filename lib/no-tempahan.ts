import type { Prisma } from "@prisma/client";

// Pass these to the prisma.$transaction that calls ambilNoTempahan. Bookings queue for the
// number, and Prisma's defaults (2 s to start, 5 s to finish) are too short for a busy moment.
export const TEMPOH_TRANSAKSI_TEMPAHAN = { maxWait: 10_000, timeout: 15_000 };

// Next running booking number for the year, e.g. KB2026-000123. Must be called inside the
// transaction that creates the booking.
// The advisory lock makes concurrent bookings take turns. Postgres releases it when the
// transaction commits or rolls back, and the read below is a new statement, so it sees the
// booking the previous holder committed. Uses the highest number rather than a count, so a
// deleted booking cannot make a later one repeat a number that is still in use.
export async function ambilNoTempahan(tx: Prisma.TransactionClient, tahun: number): Promise<string> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('no_tempahan'))`;

  const awalan = `KB${tahun}-`;
  const terakhir = await tx.booking.findFirst({
    where: { noTempahan: { startsWith: awalan } },
    orderBy: { noTempahan: "desc" },
    select: { noTempahan: true },
  });
  const nombor = terakhir ? Number(terakhir.noTempahan.slice(awalan.length)) : 0;
  return `${awalan}${String(nombor + 1).padStart(6, "0")}`;
}
