"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type ActionResult =
  | { ok: true; data: null }
  | { ok: false; error: { code: string; message: string } };

export async function getMyProfile() {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: { code: "UNAUTHORIZED", message: "Sila log masuk dahulu." } } as const;
  }
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Pengguna tidak dijumpai." } } as const;
  }
  return { ok: true, data: user } as const;
}

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: { code: "UNAUTHORIZED", message: "Sila log masuk dahulu." } };
  }

  const namaPenuh = String(formData.get("namaPenuh") ?? "").trim();
  const noTelefon = String(formData.get("noTelefon") ?? "").trim();
  const alamatPenuh = String(formData.get("alamatPenuh") ?? "").trim();
  const negeri = String(formData.get("negeri") ?? "").trim();
  const bandarDaerah = String(formData.get("bandarDaerah") ?? "").trim();
  const poskod = String(formData.get("poskod") ?? "").trim();

  if (!namaPenuh || !noTelefon) {
    return {
      ok: false,
      error: { code: "INVALID_INPUT", message: "Nama penuh dan no. telefon wajib diisi." },
    };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      namaPenuh,
      noTelefon,
      alamatPenuh: alamatPenuh || null,
      negeri: negeri || null,
      bandarDaerah: bandarDaerah || null,
      poskod: poskod || null,
    },
  });

  return { ok: true, data: null };
}
