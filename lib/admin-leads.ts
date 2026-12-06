import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const LEAD_PAGE_SIZE = 25;

export type LeadFilter = "baru" | "dihubungi" | "semua";

export function parseLeadFilter(v: string | undefined): LeadFilter {
  return v === "dihubungi" || v === "semua" ? v : "baru";
}

/** Callers must have passed requireAdmin() first. */
export async function listLeads({ filter, page = 1 }: { filter: LeadFilter; page?: number }) {
  const where: Prisma.PendaftaranMinatWhereInput =
    filter === "baru"
      ? { dihubungiPada: null }
      : filter === "dihubungi"
        ? { dihubungiPada: { not: null } }
        : {};

  const safePage = Math.max(1, Math.floor(page) || 1);
  const [total, belumDihubungi, rows] = await Promise.all([
    prisma.pendaftaranMinat.count({ where }),
    prisma.pendaftaranMinat.count({ where: { dihubungiPada: null } }),
    prisma.pendaftaranMinat.findMany({
      where,
      // New leads: oldest first, so nobody waits longest. Otherwise newest first.
      orderBy: { createdAt: filter === "baru" ? "asc" : "desc" },
      skip: (safePage - 1) * LEAD_PAGE_SIZE,
      take: LEAD_PAGE_SIZE,
    }),
  ]);

  return {
    rows,
    total,
    belumDihubungi,
    page: safePage,
    pageCount: Math.max(1, Math.ceil(total / LEAD_PAGE_SIZE)),
  };
}

/** "0123456789" -> "60123456789", the form wa.me expects. */
export function toWhatsAppNumber(localDigits: string): string {
  return localDigits.startsWith("0") ? `60${localDigits.slice(1)}` : localDigits;
}
