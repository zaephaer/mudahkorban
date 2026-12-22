// Server helper for the admin "Stok & Ternakan" tab. Not a pure module (uses Prisma); the stock
// rules it relies on live in lib/stok.ts and are tested there.
import { prisma } from "@/lib/prisma";
import { ringkasanStok, type RingkasanStok } from "@/lib/stok";

export interface AdminStokGred {
  pakejId: string;
  namaGred: string;
  aktif: boolean;
  stokEkor: number | null;
  bilanganTernakan: number;
  lembuPenuh: number;
  bahagianTerjual: number;
  ringkasan: RingkasanStok;
  ternakan: {
    id: string;
    kodTernakan: string | null;
    bahagianTerjual: number;
    bahagianMaksimum: number;
    status: string;
    noTempahan: string[];
  }[];
}

/** Callers must have passed requireAdmin() first: this returns tag numbers (admin-only, D10). */
export async function listStokTernakan(tahunProgram: string): Promise<AdminStokGred[]> {
  // Includes grades closed for sale (aktif = false) so the admin can manage and reopen them.
  const pakejList = await prisma.pakej.findMany({
    where: { tahunProgram },
    orderBy: { harga: "asc" },
    select: {
      id: true,
      namaGred: true,
      aktif: true,
      stokEkor: true,
      bilanganTernakan: true,
      ternakan: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          kodTernakan: true,
          bahagianTerjual: true,
          bahagianMaksimum: true,
          status: true,
          peruntukan: {
            orderBy: { createdAt: "asc" },
            select: { booking: { select: { noTempahan: true } } },
          },
        },
      },
    },
  });

  return pakejList.map((pakej) => ({
    pakejId: pakej.id,
    namaGred: pakej.namaGred,
    aktif: pakej.aktif,
    stokEkor: pakej.stokEkor,
    bilanganTernakan: pakej.bilanganTernakan,
    lembuPenuh: pakej.ternakan.filter((t) => t.bahagianTerjual >= t.bahagianMaksimum).length,
    bahagianTerjual: pakej.ternakan.reduce((jumlah, t) => jumlah + t.bahagianTerjual, 0),
    ringkasan: ringkasanStok(pakej.stokEkor, pakej.bilanganTernakan, pakej.ternakan),
    ternakan: pakej.ternakan.map((t) => ({
      id: t.id,
      kodTernakan: t.kodTernakan,
      bahagianTerjual: t.bahagianTerjual,
      bahagianMaksimum: t.bahagianMaksimum,
      status: t.status,
      noTempahan: [...new Set(t.peruntukan.map((p) => p.booking.noTempahan))],
    })),
  }));
}
