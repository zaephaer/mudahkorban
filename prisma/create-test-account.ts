// Usage: pnpm account:create-test <emel> "<nama penuh>" <noKP> [--admin]
// Creates a test account directly in the database pointed to by DATABASE_URL. The password is
// typed at a hidden prompt, so it never appears in shell history, logs or this file.
import "dotenv/config";
import { createInterface } from "node:readline";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const args = process.argv.slice(2);
const isAdmin = args.includes("--admin");
const [emelArg, namaPenuh, noKadPengenalan] = args.filter((a) => a !== "--admin");
const emel = emelArg?.trim().toLowerCase();

if (!emel || !namaPenuh || !noKadPengenalan || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emel)) {
  console.error('Guna: pnpm account:create-test <emel> "<nama penuh>" <noKP> [--admin]');
  process.exit(1);
}

// Reads one line without echoing what is typed.
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    const out = rl as unknown as { _writeToOutput: (s: string) => void };
    const original = out._writeToOutput.bind(rl);
    out._writeToOutput = (s: string) => {
      if (!muted || s.includes("\n")) original(s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    muted = true;
  });
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const existing = await prisma.user.findFirst({ where: { OR: [{ emel }, { noKadPengenalan }] } });
  if (existing) {
    console.error(`Akaun dengan emel atau No. KP ini sudah wujud (${existing.emel}). Tiada perubahan dibuat.`);
    process.exit(1);
  }

  const password = await askHidden(`Kata laluan untuk ${emel} (min 8 aksara): `);
  if (password.length < 8) {
    console.error("Kata laluan mesti sekurang-kurangnya 8 aksara. Tiada akaun dibuat.");
    process.exit(1);
  }
  const confirm = await askHidden("Taip semula kata laluan: ");
  if (confirm !== password) {
    console.error("Kata laluan tidak sepadan. Tiada akaun dibuat.");
    process.exit(1);
  }

  await prisma.user.create({
    data: {
      namaPenuh,
      noKadPengenalan,
      noTelefon: "0100000000",
      emel,
      passwordHash: await bcrypt.hash(password, 10),
      role: isAdmin ? "ADMIN" : "CUSTOMER",
    },
  });
  console.log(`Akaun ${isAdmin ? "ADMIN" : "PELANGGAN"} dibuat: ${emel}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
