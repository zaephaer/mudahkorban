import type { Prisma } from "@prisma/client";

export interface AuditActor {
  id: string;
  email: string;
}

// Accepts the prisma client or a transaction client, so callers can log inside their transaction.
type AuditDb = Pick<Prisma.TransactionClient, "auditLog">;

export interface AuditEntry {
  actor: AuditActor;
  action:
    | "ADMIN_LOGIN"
    | "BOOKING_STATUS_CHANGE"
    | "BOOKING_CANCEL"
    | "LEAD_CONTACTED"
    | "LEAD_REOPENED";
  entityType: "User" | "Booking" | "PendaftaranMinat";
  entityId: string;
  details?: Prisma.InputJsonValue;
}

export async function writeAudit(db: AuditDb, entry: AuditEntry): Promise<void> {
  await db.auditLog.create({
    data: {
      actorId: entry.actor.id,
      actorEmail: entry.actor.email,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      details: entry.details,
    },
  });
}
