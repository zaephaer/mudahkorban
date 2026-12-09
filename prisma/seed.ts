// Seed the 4 Korban Barakah grades from lib/gred.ts (single source of truth).
// Grades and prices follow the PIJM flyer (Korban 2027 / 1448H).
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { GRED_LIST } from "../lib/gred.ts";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const TAHUN_PROGRAM = "1448H";

// legacyNama: the name this grade had before the flyer update, so an existing row is
// renamed/re-priced in place (its bookings keep pointing at it) instead of duplicated.
const legacyNama: Record<string, string> = { "Super A": "Gred Super A" };
const ansuranBulanan: Record<string, number | null> = { "Gred B": 85, "Gred A": 140, "Super A": 180, Premium: null };

async function main() {
  for (const gred of GRED_LIST) {
    const legacy = legacyNama[gred.namaGred];
    const existing = await prisma.pakej.findFirst({
      where: {
        tahunProgram: TAHUN_PROGRAM,
        namaGred: { in: [gred.namaGred, ...(legacy ? [legacy] : [])] },
      },
    });
    if (existing) {
      // Name + prices change; weights and ansuran on existing rows are left as they were.
      await prisma.pakej.update({
        where: { id: existing.id },
        data: { namaGred: gred.namaGred, harga: gred.hargaBahagian, hargaEkor: gred.hargaEkor },
      });
      console.log(`Dikemas kini: ${existing.namaGred} -> ${gred.namaGred} RM${gred.hargaBahagian} / ekor RM${gred.hargaEkor} ${TAHUN_PROGRAM}`);
      continue;
    }
    await prisma.pakej.create({
      data: {
        namaGred: gred.namaGred,
        tahunProgram: TAHUN_PROGRAM,
        harga: gred.hargaBahagian,
        hargaEkor: gred.hargaEkor,
        beratMinKg: gred.beratMinKg,
        beratMaxKg: gred.beratMaxKg,
        ansuranBulanan: ansuranBulanan[gred.namaGred],
        bilanganBulanAnsuran: 10,
      },
    });
    console.log(`Seeded: ${gred.namaGred} ${TAHUN_PROGRAM}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
