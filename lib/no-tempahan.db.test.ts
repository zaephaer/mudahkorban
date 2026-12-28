// Needs a real PostgreSQL, because the behaviour under test is locking between transactions.
// Skipped unless TEST_DATABASE_URL is set. It never reads DATABASE_URL (local .env points at the
// production database) and refuses any host other than localhost.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { ambilNoTempahan, TEMPOH_TRANSAKSI_TEMPAHAN } from "./no-tempahan.ts";

const url = process.env.TEST_DATABASE_URL;
if (url && !["localhost", "127.0.0.1"].includes(new URL(url).hostname)) {
  throw new Error("TEST_DATABASE_URL mesti pangkalan data localhost.");
}
const opts = { skip: url ? false : "TEST_DATABASE_URL tidak ditetapkan" };
const TAHUN = 1999; // a year no real booking uses, so the test only touches its own rows

let prisma: PrismaClient;
let userId: string;
let pakejId: string;

const padam = () => prisma.booking.deleteMany({ where: { noTempahan: { startsWith: `KB${TAHUN}-` } } });

function tempah() {
  return prisma.$transaction(
    async (tx) => {
      const noTempahan = await ambilNoTempahan(tx, TAHUN);
      // The live database is a network hop away. Without this pause a local one is so fast that
      // the transactions never overlap, and the test passes even on code that clashes.
      await new Promise((r) => setTimeout(r, 25));
      await tx.booking.create({
        data: {
          noTempahan,
          userId,
          pakejId,
          tahunProgram: "UJIAN",
          jumlahBahagian: 1,
          jumlahHarga: 1,
          pilihanAgihan: "UJIAN",
        },
      });
      return noTempahan;
    },
    TEMPOH_TRANSAKSI_TEMPAHAN,
  );
}

before(async () => {
  if (!url) return;
  prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  // Open the pool's connections first, otherwise bookings queue behind connecting and hardly overlap.
  await Promise.all(Array.from({ length: 10 }, () => prisma.$executeRaw`SELECT pg_sleep(0.3)`));
  const id = `ujian-${Date.now()}`;
  userId = (
    await prisma.user.create({
      data: { emel: `${id}@ujian.test`, namaPenuh: "Ujian", noKadPengenalan: id, noTelefon: "0", passwordHash: "x" },
    })
  ).id;
  pakejId = (await prisma.pakej.create({ data: { namaGred: id, tahunProgram: "UJIAN", harga: 1 } })).id;
});

beforeEach(async () => {
  if (url) await padam();
});

after(async () => {
  if (!url) return;
  await padam();
  await prisma.pakej.delete({ where: { id: pakejId } });
  await prisma.user.delete({ where: { id: userId } });
  await prisma.$disconnect();
});

test("tempahan serentak semuanya berjaya dengan nombor berturutan", opts, async () => {
  const hasil = await Promise.allSettled(Array.from({ length: 20 }, tempah));
  const nombor = hasil.flatMap((h) => (h.status === "fulfilled" ? [h.value] : [])).sort();
  assert.deepEqual(
    nombor,
    Array.from({ length: 20 }, (_, i) => `KB${TAHUN}-${String(i + 1).padStart(6, "0")}`),
  );
});

test("nombor tidak berulang selepas satu tempahan dipadam", opts, async () => {
  const pertama = await tempah();
  await tempah();
  await prisma.booking.delete({ where: { noTempahan: pertama } });
  assert.equal(await tempah(), `KB${TAHUN}-000003`);
});
