"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { prisma } from "@/lib/prisma";

type ActionResult =
  | { ok: true; data: null }
  | { ok: false; error: { code: string; message: string } };

export async function registerUser(formData: FormData): Promise<ActionResult> {
  const namaPenuh = String(formData.get("namaPenuh") ?? "").trim();
  const noKadPengenalan = String(formData.get("noKadPengenalan") ?? "").trim();
  const noTelefon = String(formData.get("noTelefon") ?? "").trim();
  const emel = String(formData.get("emel") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const persetujuanPdpa = formData.get("persetujuanPdpa") === "ya";

  if (!namaPenuh || !noKadPengenalan || !noTelefon || !emel || !password) {
    return {
      ok: false,
      error: { code: "INVALID_INPUT", message: "Sila lengkapkan semua medan." },
    };
  }
  if (!persetujuanPdpa) {
    return {
      ok: false,
      error: { code: "PDPA_CONSENT_REQUIRED", message: "Sila bersetuju dengan Notis PDPA untuk teruskan." },
    };
  }
  if (password.length < 8) {
    return {
      ok: false,
      error: {
        code: "WEAK_PASSWORD",
        message: "Kata laluan mesti sekurang-kurangnya 8 aksara.",
      },
    };
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ emel }, { noKadPengenalan }] },
  });
  if (existing) {
    return {
      ok: false,
      error: {
        code: "DUPLICATE_USER",
        message: "Emel atau No. Kad Pengenalan sudah didaftarkan.",
      },
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { namaPenuh, noKadPengenalan, noTelefon, emel, passwordHash },
  });

  try {
    await signIn("credentials", {
      email: emel,
      password,
      redirectTo: "/pakej-korban",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        ok: false,
        error: { code: "AUTH_ERROR", message: "Pendaftaran berjaya tetapi log masuk gagal." },
      };
    }
    throw error;
  }

  return { ok: true, data: null };
}
