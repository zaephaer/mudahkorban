// Server helper: the Korban Barakah catalogue with live prices and stock per grade.
// Not a pure module (uses Prisma), so it has no unit test; the stock rules it relies on live
// in lib/stok.ts and are tested there.
import { prisma } from "@/lib/prisma";
import { gredByNama, type Gred } from "@/lib/gred";
import { ringkasanStok, stokAwam, type StokAwam } from "@/lib/stok";

export interface KatalogGred {
  pakejId: string;
  slug: Gred["slug"];
  namaGred: string;
  hargaBahagian: number;
  hargaEkor: number | null;
  beratMinKg: number | null;
  beratMaxKg: number | null;
  gambar: string;
  // Reduced shape only: this object is serialized to the client component (D7).
  stok: StokAwam;
}

// Every pakej for the program year, cheapest first. A grade closed by the admin (aktif = false) is
// still returned, marked stok.ditutup, so customers see it is closed rather than missing. Prices and weights come from the DB
// (what createBooking charges); slug and image come from lib/gred.ts. A pakej whose namaGred
// has no matching Gred is skipped rather than shown without an image or slug.
export async function getKatalog(tahunProgram: string): Promise<KatalogGred[]> {
  const pakejList = await prisma.pakej.findMany({
    where: { tahunProgram },
    orderBy: { harga: "asc" },
    include: {
      ternakan: { select: { bahagianTerjual: true, bahagianMaksimum: true, status: true } },
    },
  });

  const katalog: KatalogGred[] = [];
  for (const pakej of pakejList) {
    const gred = gredByNama(pakej.namaGred);
    if (!gred) continue;
    katalog.push({
      pakejId: pakej.id,
      slug: gred.slug,
      namaGred: pakej.namaGred,
      hargaBahagian: Number(pakej.harga),
      hargaEkor: pakej.hargaEkor === null ? null : Number(pakej.hargaEkor),
      beratMinKg: pakej.beratMinKg,
      beratMaxKg: pakej.beratMaxKg,
      gambar: gred.gambar,
      stok: stokAwam(ringkasanStok(pakej.stokEkor, pakej.bilanganTernakan, pakej.ternakan), pakej.aktif),
    });
  }
  return katalog;
}
