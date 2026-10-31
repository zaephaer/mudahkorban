// Pure booking-status rules. No Prisma runtime import: only types, so `node --test` can load it.
import type { StatusTempahan, StatusTernakan } from "@prisma/client";

export const STATUS_LABEL: Record<StatusTempahan, string> = {
  DITERIMA: "Diterima",
  BAYARAN_DITERIMA: "Bayaran Diterima",
  PENYEDIAAN_TERNAKAN: "Penyediaan Ternakan",
  HARI_KORBAN: "Hari Korban",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

const FLOW: StatusTempahan[] = [
  "DITERIMA",
  "BAYARAN_DITERIMA",
  "PENYEDIAAN_TERNAKAN",
  "HARI_KORBAN",
  "SELESAI",
];

/** The only status an admin may advance to; null when there is none (SELESAI / DIBATALKAN). */
export function nextStatus(current: StatusTempahan): StatusTempahan | null {
  const i = FLOW.indexOf(current);
  return i === -1 || i === FLOW.length - 1 ? null : FLOW[i + 1];
}

export function canCancel(status: StatusTempahan): boolean {
  return status !== "SELESAI" && status !== "DIBATALKAN";
}

export interface PeruntukanRow {
  ternakanId: string;
  bilanganBahagian: number;
  ternakanStatus: StatusTernakan;
}

export type ReleasePlan =
  | { ok: true; perTernakan: Map<string, number> }
  | { ok: false; reason: "TERNAKAN_DIPERUNTUKKAN" };

/** How many bahagian to give back to each Ternakan slot when a booking is cancelled. */
export function planRelease(rows: PeruntukanRow[]): ReleasePlan {
  const perTernakan = new Map<string, number>();
  for (const r of rows) {
    if (r.ternakanStatus === "DIPERUNTUKKAN" || r.ternakanStatus === "SELESAI") {
      return { ok: false, reason: "TERNAKAN_DIPERUNTUKKAN" };
    }
    perTernakan.set(r.ternakanId, (perTernakan.get(r.ternakanId) ?? 0) + r.bilanganBahagian);
  }
  return { ok: true, perTernakan };
}
