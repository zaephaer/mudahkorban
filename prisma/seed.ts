// Seed the 3 Korban Barakah grades — keep in sync with the marketing copy in app/page.tsx.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const TAHUN_PROGRAM = "1448H";

const pakejList = [
  {
    namaGred: "Gred Super A",
    tahunProgram: TAHUN_PROGRAM,
    beratMinKg: 480,
    beratMaxKg: 520,
    harga: 1800,
    ansuranBulanan: 180,
    bilanganBulanAnsuran: 10,
  },
  {
    namaGred: "Gred A",
    tahunProgram: TAHUN_PROGRAM,
    beratMinKg: 380,
    beratMaxKg: 410,
    harga: 1400,
    ansuranBulanan: 140,
    bilanganBulanAnsuran: 10,
  },
  {
    namaGred: "Gred B",
    tahunProgram: TAHUN_PROGRAM,
    beratMinKg: 290,
    beratMaxKg: 320,
    harga: 850,
    ansuranBulanan: 85,
    bilanganBulanAnsuran: 10,
  },
];

async function main() {
  for (const pakej of pakejList) {
    const existing = await prisma.pakej.findFirst({
      where: { namaGred: pakej.namaGred, tahunProgram: pakej.tahunProgram },
    });
    if (existing) {
      console.log(`Skip (sudah wujud): ${pakej.namaGred} ${pakej.tahunProgram}`);
      continue;
    }
    await prisma.pakej.create({ data: pakej });
    console.log(`Seeded: ${pakej.namaGred} ${pakej.tahunProgram}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
