import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { AuditActor } from "@/lib/audit";

/**
 * The real admin check. Reads the role fresh from the DB (not the JWT), so a demoted
 * admin loses access immediately. Returns null when the caller is not an admin.
 */
export async function requireAdmin(): Promise<AuditActor | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, emel: true, role: true },
  });
  if (!user || user.role !== "ADMIN") return null;

  return { id: user.id, email: user.emel };
}
