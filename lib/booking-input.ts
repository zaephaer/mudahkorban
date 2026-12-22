// Server-side validation for createBooking. Pure (no imports) so it runs under `node --test`
// and can be shared with the client form, which must offer the same agihan values.

import { BAHAGIAN_SEEKOR, MAX_BAHAGIAN_TEMPAHAN, type Jenis } from "./harga.ts";

// Wording confirmed by PIJV (testing feedback, 22 Dec 2026). AMBIL_SENDIRI keeps its original
// value because it always meant "1/3", so existing bookings stay correct.
export const AGIHAN_OPTIONS = [
  { value: "AMBIL_SEMUA", label: "Ambil semua bahagian daging" },
  { value: "AMBIL_SENDIRI", label: "Ambil 1/3 bahagian sahaja" },
  { value: "AMBIL_DUA_PERTIGA", label: "Ambil 2/3 bahagian sahaja" },
  { value: "AGIHAN_PIJV", label: "Agihan sepenuhnya bahagian oleh PIJV" },
] as const;

export type PilihanAgihan = (typeof AGIHAN_OPTIONS)[number]["value"];

// No longer offered, but bookings made before the change still hold these values.
const AGIHAN_LAMA: Record<string, string> = {
  AGIH_SAUDARA: "Agihkan kepada sanak saudara/jiran",
  SERAH_ASNAF: "Serahkan 100% kepada asnaf (MAIJ)",
};

/** Label for a stored pilihanAgihan, including retired values. */
export function labelAgihan(nilai: string): string {
  return AGIHAN_OPTIONS.find((o) => o.value === nilai)?.label ?? AGIHAN_LAMA[nilai] ?? nilai;
}

// How many peserta a booking may hold is still open (WBS 1.2 Q13). Capped at 7 for now:
// a bahagian cannot be split further, so more than 7 names per booking cannot be valid.
// A booking also cannot hold more peserta than bahagian.
export const MAX_PESERTA = 7;
export const MAX_NAMA = 100;

export interface BookingInput {
  pakejId: string;
  jenisTempahan: Jenis;
  jumlahBahagian: number;
  pilihanAgihan: PilihanAgihan;
  peserta: { namaPeserta: string; untukSiapa?: string; niatKorban?: string }[];
}

export type ParseResult =
  | { ok: true; value: BookingInput }
  | { ok: false; message: string };

function fail(message: string): ParseResult {
  return { ok: false, message };
}

function optionalText(v: unknown): string | undefined | null {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (t.length > MAX_NAMA) return null;
  return t || undefined;
}

export function parseBookingInput(raw: unknown): ParseResult {
  if (typeof raw !== "object" || raw === null) return fail("Data tempahan tidak sah.");
  const r = raw as Record<string, unknown>;

  if (typeof r.pakejId !== "string" || r.pakejId.length === 0 || r.pakejId.length > 64) {
    return fail("Sila pilih gred pakej.");
  }

  if (r.jenisTempahan !== "BAHAGIAN" && r.jenisTempahan !== "SEEKOR") {
    return fail("Sila pilih jenis tempahan.");
  }
  const jenisTempahan: Jenis = r.jenisTempahan;

  let jumlahBahagian: number;
  if (jenisTempahan === "SEEKOR") {
    jumlahBahagian = BAHAGIAN_SEEKOR;
  } else {
    const n = r.jumlahBahagian;
    if (n === BAHAGIAN_SEEKOR) return fail("Untuk 7 bahagian, sila pilih tempahan Seekor (lebih jimat).");
    if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > MAX_BAHAGIAN_TEMPAHAN) {
      return fail(`Bilangan bahagian mesti antara 1 hingga ${MAX_BAHAGIAN_TEMPAHAN}.`);
    }
    jumlahBahagian = n;
  }

  const agihan = AGIHAN_OPTIONS.find((o) => o.value === r.pilihanAgihan);
  if (!agihan) return fail("Sila pilih cara agihan daging.");

  if (!Array.isArray(r.peserta) || r.peserta.length === 0) {
    return fail("Sila masukkan sekurang-kurangnya seorang peserta.");
  }
  const maxPeserta = Math.min(MAX_PESERTA, jumlahBahagian);
  if (r.peserta.length > maxPeserta) {
    return fail(`Maksimum ${maxPeserta} peserta bagi ${jumlahBahagian} bahagian.`);
  }

  const peserta: BookingInput["peserta"] = [];
  for (const p of r.peserta) {
    if (typeof p !== "object" || p === null) return fail("Data peserta tidak sah.");
    const q = p as Record<string, unknown>;
    const nama = typeof q.namaPeserta === "string" ? q.namaPeserta.trim() : "";
    if (!nama) return fail("Sila lengkapkan nama setiap peserta.");
    if (nama.length > MAX_NAMA) return fail(`Nama peserta maksimum ${MAX_NAMA} aksara.`);
    const untukSiapa = optionalText(q.untukSiapa);
    const niatKorban = optionalText(q.niatKorban);
    if (untukSiapa === null || niatKorban === null) {
      return fail(`Maklumat peserta maksimum ${MAX_NAMA} aksara.`);
    }
    peserta.push({ namaPeserta: nama, untukSiapa, niatKorban });
  }

  return {
    ok: true,
    value: { pakejId: r.pakejId, jenisTempahan, jumlahBahagian, pilihanAgihan: agihan.value, peserta },
  };
}
