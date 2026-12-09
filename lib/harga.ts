// Pricing rules for Bahagian (1-6) vs Seekor (whole animal) bookings. Pure: no imports.

export const MAX_BAHAGIAN_TEMPAHAN = 6;
export const BAHAGIAN_SEEKOR = 7;

export type Jenis = "BAHAGIAN" | "SEEKOR";

// Total price in RM, or null when a Seekor price is requested but the package has no hargaEkor.
export function kiraJumlahHarga(
  jenis: Jenis,
  hargaBahagian: number,
  hargaEkor: number | null,
  jumlahBahagian: number,
): number | null {
  if (jenis === "SEEKOR") return hargaEkor;
  return hargaBahagian * jumlahBahagian;
}

// How much cheaper a whole animal is than 7 separate bahagian.
export function penjimatanSeekor(hargaBahagian: number, hargaEkor: number): number {
  return BAHAGIAN_SEEKOR * hargaBahagian - hargaEkor;
}

// Human label for a booking's type, e.g. "Seekor (7 bahagian)" or "3 bahagian".
export function labelTempahan(jenis: Jenis, jumlahBahagian: number): string {
  return jenis === "SEEKOR" ? `Seekor (${jumlahBahagian} bahagian)` : `${jumlahBahagian} bahagian`;
}

const rmWhole = new Intl.NumberFormat("en-MY", { maximumFractionDigits: 0 });
const rmCents = new Intl.NumberFormat("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatRM(n: number): string {
  return `RM ${Number.isInteger(n) ? rmWhole.format(n) : rmCents.format(n)}`;
}
