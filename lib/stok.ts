// Per-grade stock rules and admin stock input parsing. Pure: no Prisma, no "@/" alias.
import { BAHAGIAN_SEEKOR, MAX_BAHAGIAN_TEMPAHAN } from "./harga.ts";

export interface SlotStok {
  bahagianTerjual: number;
  bahagianMaksimum: number;
  status: "DIBUKA" | "PENUH" | "DIPERUNTUKKAN" | "SELESAI";
}

export type StatusStok = "MASIH_TERSEDIA" | "STOK_HABIS";

export const STATUS_STOK_LABEL: Record<StatusStok, string> = {
  MASIH_TERSEDIA: "Masih Tersedia",
  STOK_HABIS: "Stok Habis",
};

export interface RingkasanStok {
  bahagianTersedia: number | null; // null = unlimited
  seekorTersedia: number | null; // null = unlimited
  statusBahagian: StatusStok;
  statusSeekor: StatusStok;
  // The open slot with the most bahagian sold, where 0 < terjual < maksimum.
  lembuSeparaDitempah: { terjual: number; maksimum: number } | null;
}

export const MAX_STOK_EKOR = 10000;

function statusDaripadaBilangan(n: number | null): StatusStok {
  return n === 0 ? "STOK_HABIS" : "MASIH_TERSEDIA";
}

// Stock 0 is the admin's "stop selling this grade" switch: nothing is available, even if an
// opened lembu still has unsold bahagian. Existing bookings are not affected.
export function jualanDitutup(stokEkor: number | null): boolean {
  return stokEkor === 0;
}

export function ringkasanStok(
  stokEkor: number | null,
  bilanganTernakan: number,
  slots: SlotStok[],
): RingkasanStok {
  const dibuka = slots.filter((x) => x.status === "DIBUKA");

  let separa: { terjual: number; maksimum: number } | null = null;
  for (const x of dibuka) {
    if (x.bahagianTerjual > 0 && x.bahagianTerjual < x.bahagianMaksimum) {
      if (separa === null || x.bahagianTerjual > separa.terjual) {
        separa = { terjual: x.bahagianTerjual, maksimum: x.bahagianMaksimum };
      }
    }
  }

  if (jualanDitutup(stokEkor)) {
    return {
      bahagianTersedia: 0,
      seekorTersedia: 0,
      statusBahagian: "STOK_HABIS",
      statusSeekor: "STOK_HABIS",
      lembuSeparaDitempah: null,
    };
  }

  if (stokEkor === null) {
    return {
      bahagianTersedia: null,
      seekorTersedia: null,
      statusBahagian: "MASIH_TERSEDIA",
      statusSeekor: "MASIH_TERSEDIA",
      lembuSeparaDitempah: separa,
    };
  }

  const belumDibuka = Math.max(0, stokEkor - bilanganTernakan);
  const bahagianTersedia =
    dibuka.reduce((jumlah, x) => jumlah + (x.bahagianMaksimum - x.bahagianTerjual), 0) +
    BAHAGIAN_SEEKOR * belumDibuka;
  const seekorTersedia = dibuka.filter((x) => x.bahagianTerjual === 0).length + belumDibuka;

  return {
    bahagianTersedia,
    seekorTersedia,
    statusBahagian: statusDaripadaBilangan(bahagianTersedia),
    statusSeekor: statusDaripadaBilangan(seekorTersedia),
    lembuSeparaDitempah: separa,
  };
}

// What the public catalogue may send to the browser (D7): statuses and the per-booking limit,
// never the exact number of bahagian or lembu left. Counts stay server-side.
export interface StokAwam {
  statusBahagian: StatusStok;
  statusSeekor: StatusStok;
  lembuSeparaDitempah: { terjual: number; maksimum: number } | null;
  maxBahagian: number;
}

export function stokAwam(r: RingkasanStok): StokAwam {
  return {
    statusBahagian: r.statusBahagian,
    statusSeekor: r.statusSeekor,
    lembuSeparaDitempah: r.lembuSeparaDitempah,
    maxBahagian: Math.min(MAX_BAHAGIAN_TEMPAHAN, r.bahagianTersedia ?? MAX_BAHAGIAN_TEMPAHAN),
  };
}

// Admin input for stock: blank = unlimited (null); 0 = close sales; otherwise a whole number
// between minimum (lembu already opened) and MAX_STOK_EKOR.
export function parseStokEkor(
  raw: string,
  minimum: number,
): { ok: true; value: number | null } | { ok: false; message: string } {
  const teks = raw.trim();
  if (teks === "") return { ok: true, value: null };
  if (!/^\d+$/.test(teks)) {
    return { ok: false, message: "Sila masukkan nombor bulat, atau kosongkan untuk tanpa had." };
  }
  const nilai = Number(teks);
  if (nilai > MAX_STOK_EKOR) return { ok: false, message: `Maksimum ${MAX_STOK_EKOR} ekor.` };
  if (nilai !== 0 && nilai < minimum) {
    return {
      ok: false,
      message: `Stok tidak boleh kurang daripada ${minimum} ekor (lembu yang telah dibuka). Masukkan 0 untuk menutup jualan.`,
    };
  }
  return { ok: true, value: nilai };
}
