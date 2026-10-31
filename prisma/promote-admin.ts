// Usage: pnpm admin:promote someone@example.com
// Promotes an already-registered user to ADMIN. They must sign out and in again afterwards.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const emel = process.argv[2]?.trim().toLowerCase();
if (!emel) {
  console.error("Guna: pnpm admin:promote <emel>");
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const user = await prisma.user.findUnique({ where: { emel } });
  if (!user) {
    console.error(`Pengguna tidak dijumpai: ${emel}. Daftar akaun di laman web dahulu.`);
    process.exit(1);
  }
  await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
  console.log(`${emel} kini ADMIN. Log keluar dan log masuk semula untuk aktifkan.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
