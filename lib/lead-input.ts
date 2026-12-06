// Validation for the public "Daftar Minat & Konsultasi" form. Pure (no imports) so it runs
// under `node --test` and is shared by the client form and the server action.

export const PAKEJ_MINAT = [
  { value: "Gred B", label: "Gred B — RM891" },
  { value: "Gred A", label: "Gred A — RM973" },
  { value: "Super A", label: "Super A — RM1,200" },
  { value: "Premium", label: "Premium — RM1,349" },
  { value: "1 Ekor Penuh Korporat", label: "1 Ekor Penuh Korporat (7 Bahagian)" },
] as const;

export const BAYARAN_PENUH = "Bayaran Penuh 100%";
export const MAX_BULAN_ANSURAN = 12;
export const MAX_NAMA = 100;
export const MAX_CATATAN = 1000;

export interface LeadInput {
  namaPenuh: string;
  noTelefon: string;
  pakejPilihan: string;
  pelanBayaran: string;
  catatan?: string;
}

export type LeadParseResult = { ok: true; value: LeadInput } | { ok: false; message: string };

/**
 * Normalises a Malaysian phone number to local digits ("0123456789").
 * Accepts spaces, dashes, brackets and a +60 / 60 prefix. Returns null when it cannot be
 * a Malaysian number: 0 followed by 8–10 digits covers mobile (01x) and landlines.
 */
export function normaliseMyPhone(raw: string): string | null {
  if (!/^[\d\s\-+()]+$/.test(raw.trim())) return null;
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("60")) digits = `0${digits.slice(2)}`;
  return /^0\d{8,10}$/.test(digits) ? digits : null;
}

function isValidPelan(v: string): boolean {
  if (v === BAYARAN_PENUH) return true;
  const m = /^Ansuran (\d{1,2}) Bulan$/.exec(v);
  if (!m) return false;
  const n = Number(m[1]);
  return n >= 1 && n <= MAX_BULAN_ANSURAN;
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export function parseLeadInput(raw: Record<string, unknown>): LeadParseResult {
  const namaPenuh = str(raw.namaPenuh);
  if (!namaPenuh) return { ok: false, message: "Sila masukkan nama penuh anda." };
  if (namaPenuh.length > MAX_NAMA) {
    return { ok: false, message: `Nama maksimum ${MAX_NAMA} aksara.` };
  }

  const noTelefon = normaliseMyPhone(str(raw.noTelefon));
  if (!noTelefon) {
    return { ok: false, message: "Sila masukkan nombor telefon Malaysia yang sah, cth. 012-3456789." };
  }

  const pakejPilihan = str(raw.pakejPilihan);
  if (!PAKEJ_MINAT.some((p) => p.value === pakejPilihan)) {
    return { ok: false, message: "Sila pilih pakej lembu." };
  }

  const pelanBayaran = str(raw.pelanBayaran);
  if (!isValidPelan(pelanBayaran)) return { ok: false, message: "Sila pilih pelan bayaran." };

  const catatan = str(raw.catatan);
  if (catatan.length > MAX_CATATAN) {
    return { ok: false, message: `Catatan maksimum ${MAX_CATATAN} aksara.` };
  }

  if (raw.persetujuanPdpa !== true) {
    return { ok: false, message: "Sila bersetuju dengan Notis PDPA untuk teruskan." };
  }

  return {
    ok: true,
    value: { namaPenuh, noTelefon, pakejPilihan, pelanBayaran, catatan: catatan || undefined },
  };
}
