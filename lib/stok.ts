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

export const MIN_STOK_EKOR = 1; // A6, 22 Dec 2026: stock 0 is not allowed
export const MAX_STOK_EKOR = 10000;

// Lowest stock the admin may enter: never below the lembu already opened.
export function minimumStok(bilanganTernakan: number): number {
  return Math.max(MIN_STOK_EKOR, bilanganTernakan);
}

function statusDaripadaBilangan(n: number | null): StatusStok {
  return n === 0 ? "STOK_HABIS" : "MASIH_TERSEDIA";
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
  ditutup: boolean; // admin closed sales of this grade (Pakej.aktif = false)
}

export const JUALAN_DITUTUP_LABEL = "Jualan Ditutup";

// A closed grade stays in the catalogue but nothing can be booked, whatever stock is left.
export function stokAwam(r: RingkasanStok, aktif = true): StokAwam {
  if (!aktif) {
    return {
      statusBahagian: "STOK_HABIS",
      statusSeekor: "STOK_HABIS",
      lembuSeparaDitempah: null,
      maxBahagian: 0,
      ditutup: true,
    };
  }
  return {
    statusBahagian: r.statusBahagian,
    statusSeekor: r.statusSeekor,
    lembuSeparaDitempah: r.lembuSeparaDitempah,
    maxBahagian: Math.min(MAX_BAHAGIAN_TEMPAHAN, r.bahagianTersedia ?? MAX_BAHAGIAN_TEMPAHAN),
    ditutup: false,
  };
}

// Admin input for stock: blank = unlimited (null); otherwise a whole number between
// minimumStok(lembu already opened) and MAX_STOK_EKOR.
export function parseStokEkor(
  raw: string,
  bilanganTernakan: number,
): { ok: true; value: number | null } | { ok: false; message: string } {
  const teks = raw.trim();
  if (teks === "") return { ok: true, value: null };
  if (!/^\d+$/.test(teks)) {
    return { ok: false, message: "Sila masukkan nombor bulat, atau kosongkan untuk tanpa had." };
  }
  const nilai = Number(teks);
  if (nilai > MAX_STOK_EKOR) return { ok: false, message: `Maksimum ${MAX_STOK_EKOR} ekor.` };
  const minimum = minimumStok(bilanganTernakan);
  if (nilai < minimum) {
    return {
      ok: false,
      message:
        bilanganTernakan > MIN_STOK_EKOR
          ? `Stok tidak boleh kurang daripada ${minimum} ekor (lembu yang telah dibuka).`
          : `Stok minimum ialah ${MIN_STOK_EKOR} ekor.`,
    };
  }
  return { ok: true, value: nilai };
}
