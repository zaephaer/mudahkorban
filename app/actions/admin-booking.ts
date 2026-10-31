"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { writeAudit } from "@/lib/audit";
import { canCancel, nextStatus, planRelease } from "@/lib/booking-status";

type ActionResult = { ok: true } | { ok: false; error: { code: string; message: string } };

function fail(code: string, message: string): ActionResult {
  return { ok: false, error: { code, message } };
}

const FORBIDDEN = () => fail("FORBIDDEN", "Akses ditolak.");
const SERVER_ERROR = () => fail("SERVER_ERROR", "Ralat pelayan. Sila cuba lagi.");

function refresh(bookingId: string) {
  revalidatePath("/admin");
  revalidatePath(`/admin/tempahan/${bookingId}`);
}

export async function advanceBookingStatus(bookingId: string): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return FORBIDDEN();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResult> => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        select: { status: true },
      });
      if (!booking) return fail("NOT_FOUND", "Tempahan tidak dijumpai.");

      const next = nextStatus(booking.status);
      if (!next) return fail("NO_NEXT_STATUS", "Status ini tidak boleh dimajukan lagi.");

      // Only update if the status is still what we read (guards against a concurrent change).
      const updated = await tx.booking.updateMany({
        where: { id: bookingId, status: booking.status },
        data: { status: next },
      });
      if (updated.count === 0) {
        return fail("CONFLICT", "Status tempahan baru sahaja berubah. Sila muat semula halaman.");
      }

      await writeAudit(tx, {
        actor,
        action: "BOOKING_STATUS_CHANGE",
        entityType: "Booking",
        entityId: bookingId,
        details: { from: booking.status, to: next },
      });
      return { ok: true };
    });

    if (result.ok) refresh(bookingId);
    return result;
  } catch (err) {
    console.error("[advanceBookingStatus]", err);
    return SERVER_ERROR();
  }
}

export async function cancelBooking(bookingId: string): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return FORBIDDEN();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResult> => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { peruntukan: { include: { ternakan: { select: { status: true } } } } },
      });
      if (!booking) return fail("NOT_FOUND", "Tempahan tidak dijumpai.");
      if (!canCancel(booking.status)) {
        return fail("NOT_CANCELLABLE", "Tempahan ini tidak boleh dibatalkan.");
      }

      const plan = planRelease(
        booking.peruntukan.map((p) => ({
          ternakanId: p.ternakanId,
          bilanganBahagian: p.bilanganBahagian,
          ternakanStatus: p.ternakan.status,
        })),
      );
      if (!plan.ok) {
        return fail(
          "TERNAKAN_DIPERUNTUKKAN",
          "Tempahan ini sudah diperuntukkan kepada ternakan sebenar dan tidak boleh dibatalkan di sini.",
        );
      }

      const marked = await tx.booking.updateMany({
        where: { id: bookingId, status: booking.status },
        data: { status: "DIBATALKAN" },
      });
      if (marked.count === 0) {
        return fail("CONFLICT", "Status tempahan baru sahaja berubah. Sila muat semula halaman.");
      }

      for (const [ternakanId, bahagian] of plan.perTernakan) {
        await tx.ternakan.update({
          where: { id: ternakanId },
          data: { bahagianTerjual: { decrement: bahagian } },
        });
        // A full slot has room again once bahagian are released.
        await tx.ternakan.updateMany({
          where: { id: ternakanId, status: "PENUH" },
          data: { status: "DIBUKA" },
        });
      }
      await tx.peruntukanBahagian.deleteMany({ where: { bookingId } });

      await writeAudit(tx, {
        actor,
        action: "BOOKING_CANCEL",
        entityType: "Booking",
        entityId: bookingId,
        details: { fromStatus: booking.status, released: Object.fromEntries(plan.perTernakan) },
      });
      return { ok: true };
    });

    if (result.ok) refresh(bookingId);
    return result;
  } catch (err) {
    console.error("[cancelBooking]", err);
    return SERVER_ERROR();
  }
}
