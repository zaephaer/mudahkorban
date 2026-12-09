// Admin input for an animal's tag number (kodTernakan). Pure: no Prisma, no "@/" alias.
// Admin-only: customer-facing pages must never show this value (D10).

export const MAX_KOD = 30;

const POLA_KOD = /^[A-Z0-9][A-Z0-9-]*$/;

/** Trims and uppercases. Blank clears the tag (null). */
export function parseKodTernakan(
  raw: unknown,
): { ok: true; value: string | null } | { ok: false; message: string } {
  if (typeof raw !== "string") return { ok: false, message: "Nombor tag tidak sah." };
  const kod = raw.trim().toUpperCase();
  if (kod === "") return { ok: true, value: null };
  if (kod.length > MAX_KOD) return { ok: false, message: `Maksimum ${MAX_KOD} aksara.` };
  if (!POLA_KOD.test(kod)) {
    return {
      ok: false,
      message: "Gunakan huruf, nombor dan sengkang (-) sahaja, bermula dengan huruf atau nombor.",
    };
  }
  return { ok: true, value: kod };
}
