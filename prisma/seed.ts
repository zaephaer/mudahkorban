// Seed the 4 Korban Barakah grades — keep in sync with the marketing copy in app/page.tsx.
// Grades and per-bahagian prices follow the PIJM flyer (Korban 2027 / 1448H).
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const TAHUN_PROGRAM = "1448H";

// legacyNama: the name this grade had before the flyer update, so an existing row is
// renamed/re-priced in place (its bookings keep pointing at it) instead of duplicated.
const pakejList = [
  { namaGred: "Gred B", legacyNama: "Gred B", harga: 891, beratMinKg: 290, beratMaxKg: 320, ansuranBulanan: 85 },
  { namaGred: "Gred A", legacyNama: "Gred A", harga: 973, beratMinKg: 380, beratMaxKg: 410, ansuranBulanan: 140 },
  { namaGred: "Super A", legacyNama: "Gred Super A", harga: 1200, beratMinKg: 480, beratMaxKg: 520, ansuranBulanan: 180 },
  { namaGred: "Premium", legacyNama: undefined, harga: 1349, beratMinKg: null, beratMaxKg: null, ansuranBulanan: null },
];

async function main() {
  for (const { legacyNama, ...pakej } of pakejList) {
    const existing = await prisma.pakej.findFirst({
      where: {
        tahunProgram: TAHUN_PROGRAM,
        namaGred: { in: [pakej.namaGred, ...(legacyNama ? [legacyNama] : [])] },
      },
    });
    if (existing) {
      // Only name + price change; weights and ansuran on existing rows are left as they were.
      await prisma.pakej.update({
        where: { id: existing.id },
        data: { namaGred: pakej.namaGred, harga: pakej.harga },
      });
      console.log(`Dikemas kini: ${existing.namaGred} -> ${pakej.namaGred} RM${pakej.harga} ${TAHUN_PROGRAM}`);
      continue;
    }
    await prisma.pakej.create({ data: { ...pakej, tahunProgram: TAHUN_PROGRAM, bilanganBulanAnsuran: 10 } });
    console.log(`Seeded: ${pakej.namaGred} ${TAHUN_PROGRAM}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
