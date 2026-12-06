"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { writeAudit } from "@/lib/audit";
import { parseLeadInput } from "@/lib/lead-input";

type ActionResult = { ok: true } | { ok: false; error: { code: string; message: string } };

// The same phone submitting again within this window is treated as a repeat, not a new lead.
const DEDUPE_WINDOW_MS = 10 * 60 * 1000;

export interface SubmitLeadInput {
  namaPenuh: string;
  noTelefon: string;
  pakejPilihan: string;
  pelanBayaran: string;
  catatan?: string;
  persetujuanPdpa: boolean;
  /** Honeypot: hidden from people, so only bots fill it in. */
  laman?: string;
}

/** Public: no login needed. Stores a "Daftar Minat & Konsultasi" lead for staff to call back. */
export async function submitLead(raw: SubmitLeadInput): Promise<ActionResult> {
  if (typeof raw !== "object" || raw === null) {
    return { ok: false, error: { code: "INVALID_INPUT", message: "Data borang tidak sah." } };
  }
  // Pretend success to bots so they get no signal to adapt.
  if (typeof raw.laman === "string" && raw.laman.trim() !== "") return { ok: true };

  const parsed = parseLeadInput(raw as unknown as Record<string, unknown>);
  if (!parsed.ok) {
    return { ok: false, error: { code: "INVALID_INPUT", message: parsed.message } };
  }
  const lead = parsed.value;

  try {
    const recent = await prisma.pendaftaranMinat.findFirst({
      where: {
        noTelefon: lead.noTelefon,
        createdAt: { gte: new Date(Date.now() - DEDUPE_WINDOW_MS) },
      },
      select: { id: true },
    });
    if (!recent) {
      await prisma.pendaftaranMinat.create({ data: { ...lead, persetujuanPdpa: true } });
      revalidatePath("/admin");
    }
    return { ok: true };
  } catch (err) {
    console.error("[submitLead]", err);
    return {
      ok: false,
      error: {
        code: "SERVER_ERROR",
        message: "Maaf, borang tidak dapat dihantar sekarang. Sila cuba lagi atau hubungi kami melalui WhatsApp.",
      },
    };
  }
}

/** Admin: marks a lead as contacted (or clears it), with an audit entry. */
export async function setLeadContacted(leadId: string, contacted: boolean): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return { ok: false, error: { code: "FORBIDDEN", message: "Akses ditolak." } };
  if (typeof leadId !== "string" || !leadId || typeof contacted !== "boolean") {
    return { ok: false, error: { code: "INVALID_INPUT", message: "Data tidak sah." } };
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.pendaftaranMinat.updateMany({
        where: { id: leadId },
        data: contacted
          ? { dihubungiPada: new Date(), dihubungiOleh: actor.email }
          : { dihubungiPada: null, dihubungiOleh: null },
      });
      if (res.count === 0) return false;
      await writeAudit(tx, {
        actor,
        action: contacted ? "LEAD_CONTACTED" : "LEAD_REOPENED",
        entityType: "PendaftaranMinat",
        entityId: leadId,
      });
      return true;
    });
    if (!updated) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Rekod tidak dijumpai." } };
    }
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    console.error("[setLeadContacted]", err);
    return { ok: false, error: { code: "SERVER_ERROR", message: "Ralat pelayan. Sila cuba lagi." } };
  }
}
