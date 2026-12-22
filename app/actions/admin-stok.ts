"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { writeAudit } from "@/lib/audit";
import { parseStokEkor } from "@/lib/stok";
import { parseKodTernakan } from "@/lib/kod-ternakan-input";

type ActionResult = { ok: true } | { ok: false; error: { code: string; message: string } };

function fail(code: string, message: string): ActionResult {
  return { ok: false, error: { code, message } };
}

const FORBIDDEN = () => fail("FORBIDDEN", "Akses ditolak.");
const SERVER_ERROR = () => fail("SERVER_ERROR", "Ralat pelayan. Sila cuba lagi.");
const INVALID_ID = () => fail("INVALID_INPUT", "Rekod tidak sah.");
const CONFLICT = () => fail("CONFLICT", "Data baru sahaja berubah. Sila muat semula halaman.");

// IDs are cuids; anything else is rejected before touching the DB.
const MAX_ID = 64;
function isSaneId(id: unknown): id is string {
  return typeof id === "string" && id.length > 0 && id.length <= MAX_ID;
}

/** Sets a grade's stock in ekor. Blank = unlimited; otherwise at least 1 and not below the lembu already opened. */
export async function setStokPakej(pakejId: string, raw: string): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return FORBIDDEN();
  if (!isSaneId(pakejId)) return INVALID_ID();
  if (typeof raw !== "string" || raw.length > 20) {
    return fail("INVALID_INPUT", "Sila masukkan nombor bulat, atau kosongkan untuk tanpa had.");
  }

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResult> => {
      const pakej = await tx.pakej.findUnique({
        where: { id: pakejId },
        select: { stokEkor: true, bilanganTernakan: true },
      });
      if (!pakej) return fail("NOT_FOUND", "Pakej tidak dijumpai.");

      const parsed = parseStokEkor(raw, pakej.bilanganTernakan);
      if (!parsed.ok) return fail("INVALID_INPUT", parsed.message);

      // Only update if no lembu was opened since we read (the minimum would have changed).
      const updated = await tx.pakej.updateMany({
        where: { id: pakejId, bilanganTernakan: pakej.bilanganTernakan },
        data: { stokEkor: parsed.value },
      });
      if (updated.count === 0) return CONFLICT();

      await writeAudit(tx, {
        actor,
        action: "PAKEJ_STOK_CHANGE",
        entityType: "Pakej",
        entityId: pakejId,
        details: { from: pakej.stokEkor, to: parsed.value },
      });
      return { ok: true };
    });

    if (result.ok) {
      revalidatePath("/admin");
      revalidatePath("/katalog");
    }
    return result;
  } catch (err) {
    console.error("[setStokPakej]", err);
    return SERVER_ERROR();
  }
}

/** Closes or reopens sales of a grade. Existing bookings, stock and lembu are left as they are. */
export async function setJualanPakej(pakejId: string, buka: boolean): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return FORBIDDEN();
  if (!isSaneId(pakejId)) return INVALID_ID();
  if (typeof buka !== "boolean") return fail("INVALID_INPUT", "Pilihan tidak sah.");

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResult> => {
      // Compare-and-set: a second click or another admin's change matches 0 rows.
      const updated = await tx.pakej.updateMany({
        where: { id: pakejId, aktif: !buka },
        data: { aktif: buka },
      });
      if (updated.count === 0) return CONFLICT();

      await writeAudit(tx, {
        actor,
        action: "PAKEJ_JUALAN_CHANGE",
        entityType: "Pakej",
        entityId: pakejId,
        details: { from: buka ? "DITUTUP" : "DIBUKA", to: buka ? "DIBUKA" : "DITUTUP" },
      });
      return { ok: true };
    });

    revalidatePath("/admin");
    revalidatePath("/katalog");
    return result;
  } catch (err) {
    console.error("[setJualanPakej]", err);
    return SERVER_ERROR();
  }
}

/** Sets or clears (blank) the tag number of an opened lembu. Tags are unique across all ternakan. */
export async function setKodTernakan(ternakanId: string, raw: string): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return FORBIDDEN();
  if (!isSaneId(ternakanId)) return INVALID_ID();
  if (typeof raw !== "string" || raw.length > 200) {
    return fail("INVALID_INPUT", "Nombor tag tidak sah.");
  }

  const parsed = parseKodTernakan(raw);
  if (!parsed.ok) return fail("INVALID_INPUT", parsed.message);
  const kodTernakan = parsed.value;

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResult> => {
      const ternakan = await tx.ternakan.findUnique({
        where: { id: ternakanId },
        select: { kodTernakan: true },
      });
      if (!ternakan) return fail("NOT_FOUND", "Ternakan tidak dijumpai.");
      // Unchanged: nothing to write or audit.
      if (ternakan.kodTernakan === kodTernakan) return { ok: true };

      await tx.ternakan.update({ where: { id: ternakanId }, data: { kodTernakan } });

      await writeAudit(tx, {
        actor,
        action: "TERNAKAN_KOD_CHANGE",
        entityType: "Ternakan",
        entityId: ternakanId,
        details: { from: ternakan.kodTernakan, to: kodTernakan },
      });
      return { ok: true };
    });

    if (result.ok) revalidatePath("/admin");
    return result;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return fail("KOD_DIGUNAKAN", "Nombor tag ini telah digunakan bagi ternakan lain.");
    }
    console.error("[setKodTernakan]", err);
    return SERVER_ERROR();
  }
}
