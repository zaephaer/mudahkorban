// Server-side validation for createBooking. Pure (no imports) so it runs under `node --test`
// and can be shared with the client form, which must offer the same agihan values.

export const AGIHAN_OPTIONS = [
  { value: "AMBIL_SENDIRI", label: "Ambil 1/3 bahagian daging sendiri" },
  { value: "AGIH_SAUDARA", label: "Agihkan kepada sanak saudara/jiran" },
  { value: "SERAH_ASNAF", label: "Serahkan 100% kepada asnaf (MAIJ)" },
] as const;

export type PilihanAgihan = (typeof AGIHAN_OPTIONS)[number]["value"];

// 1 ekor = 7 bahagian. A single booking never spans more than one animal's worth.
export const MAX_BAHAGIAN = 7;
// How many peserta a booking may hold is still open (WBS 1.2 Q13). Capped at 7 for now:
// a bahagian cannot be split further, so more than 7 names per booking cannot be valid.
export const MAX_PESERTA = 7;
export const MAX_NAMA = 100;

export interface BookingInput {
  pakejId: string;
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

  const jumlahBahagian = r.jumlahBahagian;
  if (
    typeof jumlahBahagian !== "number" ||
    !Number.isInteger(jumlahBahagian) ||
    jumlahBahagian < 1 ||
    jumlahBahagian > MAX_BAHAGIAN
  ) {
    return fail(`Bilangan bahagian mesti antara 1 hingga ${MAX_BAHAGIAN}.`);
  }

  const agihan = AGIHAN_OPTIONS.find((o) => o.value === r.pilihanAgihan);
  if (!agihan) return fail("Sila pilih cara agihan daging.");

  if (!Array.isArray(r.peserta) || r.peserta.length === 0) {
    return fail("Sila masukkan sekurang-kurangnya seorang peserta.");
  }
  if (r.peserta.length > MAX_PESERTA) {
    return fail(`Maksimum ${MAX_PESERTA} peserta bagi setiap tempahan.`);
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
    value: { pakejId: r.pakejId, jumlahBahagian, pilihanAgihan: agihan.value, peserta },
  };
}
