# Admin Portal Slice 1 (Foundation + Booking Management) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static `/admin` "Lejar Tempahan" mockup tab with a real, admin-only booking manager (list, detail, advance status, cancel) backed by an audit log, and close the hole that `/admin` is open to anyone.

**Architecture:** Server Actions + server components inside the existing `/admin` route. Access = role in the JWT (for `proxy.ts` redirects) plus a `requireAdmin()` helper that re-reads the role from the DB in every admin page/action (the real security boundary). Business rules (status chain, cancel release) live in one pure, unit-tested module. Every admin write goes through `writeAudit(tx, …)` inside the same transaction.

**Tech Stack:** Next.js 16.3.3 (App Router, `proxy.ts`), React 19, TypeScript, Prisma 7 (+ `@prisma/adapter-pg`, Neon Postgres), Auth.js v5 beta (JWT sessions), `node --test` (Node 24, built-in TS support) for the one test file.

**Spec:** `docs/superpowers/specs/2026-10-31-admin-foundation-bookings-design.md`

**Read before coding (per `AGENTS.md`):** `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md` and `node_modules/next/dist/docs/01-app/02-guides/server-actions.md`. This Next.js version differs from older ones; `params` and `searchParams` in pages are Promises (see `app/tempahan-saya/[bookingId]/page.tsx`).

**Shared-database warning:** dev and the live site share one Neon DB. Task 2's migration adds one empty table (`audit_log`); it is additive and old code ignores it. Do not run the seed or anything destructive.

---

## File Structure

| File | Action | Responsibility |
|---|---|---|
| `lib/booking-status.ts` | Create | Pure: status labels, `nextStatus`, `canCancel`, `planRelease` |
| `lib/booking-status.test.ts` | Create | `node --test` file for the above |
| `tsconfig.json` | Modify | Exclude `*.test.ts` (they import `./x.ts`) |
| `package.json` | Modify | `test` and `admin:promote` scripts |
| `prisma/schema.prisma` | Modify | `AuditLog` model |
| `prisma/migrations/<ts>_add_audit_log/` | Create (generated) | Migration SQL |
| `lib/audit.ts` | Create | `writeAudit(db, entry)` |
| `auth.ts` | Modify | `role` in JWT/session; `ADMIN_LOGIN` audit |
| `proxy.ts` | Modify | Gate `/admin/*` |
| `lib/require-admin.ts` | Create | `requireAdmin()` (fresh DB role check) |
| `prisma/promote-admin.ts` | Create | CLI: promote a registered user to ADMIN |
| `components/site-header.tsx` | Modify | Show "Portal Admin" only to admins |
| `app/actions/booking.ts` | Modify | Atomic `allocateBahagian` (race fix) |
| `lib/admin-bookings.ts` | Create | `listBookings`, `getBookingDetail` (read queries) |
| `app/actions/admin-booking.ts` | Create | `advanceBookingStatus`, `cancelBooking` |
| `components/admin-booking-actions.tsx` | Create | Client buttons for advance/cancel |
| `components/admin-booking-ledger.tsx` | Create | Server component: search/filter/table/pagination |
| `app/admin/tempahan/[bookingId]/page.tsx` | Create | Admin booking detail page |
| `app/admin/page.tsx` | Modify | Admin-gated server page feeding the ledger |
| `components/admin-dashboard-mock.tsx` | Modify | Accept `initialTab` + `tempahanSlot`; relabel mock data |

---

### Task 1: Pure status and release logic (TDD)

**Files:**
- Create: `lib/booking-status.ts`
- Create: `lib/booking-status.test.ts`
- Modify: `tsconfig.json` (exclude tests)
- Modify: `package.json` (add `test` script)

- [ ] **Step 1: Add the test script and exclude tests from `tsc`**

In `package.json`, add inside `"scripts"` (after `"format:check"`):

```json
    "format:check": "prettier --check .",
    "test": "node --test \"lib/**/*.test.ts\"",
    "admin:promote": "node prisma/promote-admin.ts"
```

(Keep the comma on the previous line. `admin:promote` is used in Task 3.)

In `tsconfig.json`, change the last line of the file from:

```json
  "exclude": ["node_modules"]
```

to:

```json
  "exclude": ["node_modules", "**/*.test.ts"]
```

Reason: test files import `./booking-status.ts` (Node needs the extension); `tsc` rejects that unless excluded.

- [ ] **Step 2: Write the failing test**

Create `lib/booking-status.test.ts`:

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { canCancel, nextStatus, planRelease } from "./booking-status.ts";

test("nextStatus walks the chain one step at a time", () => {
  assert.equal(nextStatus("DITERIMA"), "BAYARAN_DITERIMA");
  assert.equal(nextStatus("BAYARAN_DITERIMA"), "PENYEDIAAN_TERNAKAN");
  assert.equal(nextStatus("PENYEDIAAN_TERNAKAN"), "HARI_KORBAN");
  assert.equal(nextStatus("HARI_KORBAN"), "SELESAI");
});

test("nextStatus returns null at the end of the chain and for cancelled bookings", () => {
  assert.equal(nextStatus("SELESAI"), null);
  assert.equal(nextStatus("DIBATALKAN"), null);
});

test("canCancel is false only for SELESAI and DIBATALKAN", () => {
  assert.equal(canCancel("DITERIMA"), true);
  assert.equal(canCancel("HARI_KORBAN"), true);
  assert.equal(canCancel("SELESAI"), false);
  assert.equal(canCancel("DIBATALKAN"), false);
});

test("planRelease sums bahagian per ternakan", () => {
  const plan = planRelease([
    { ternakanId: "t1", bilanganBahagian: 3, ternakanStatus: "DIBUKA" },
    { ternakanId: "t2", bilanganBahagian: 2, ternakanStatus: "PENUH" },
    { ternakanId: "t1", bilanganBahagian: 1, ternakanStatus: "DIBUKA" },
  ]);
  assert.equal(plan.ok, true);
  if (plan.ok) {
    assert.deepEqual([...plan.perTernakan], [
      ["t1", 4],
      ["t2", 2],
    ]);
  }
});

test("planRelease refuses when a slot is already allocated to a real animal", () => {
  const plan = planRelease([
    { ternakanId: "t1", bilanganBahagian: 3, ternakanStatus: "DIPERUNTUKKAN" },
  ]);
  assert.deepEqual(plan, { ok: false, reason: "TERNAKAN_DIPERUNTUKKAN" });
  const done = planRelease([
    { ternakanId: "t1", bilanganBahagian: 3, ternakanStatus: "SELESAI" },
  ]);
  assert.deepEqual(done, { ok: false, reason: "TERNAKAN_DIPERUNTUKKAN" });
});

test("planRelease of a booking with no allocations is an empty, ok plan", () => {
  const plan = planRelease([]);
  assert.equal(plan.ok, true);
  if (plan.ok) assert.equal(plan.perTernakan.size, 0);
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `pnpm test`
Expected: FAIL — `Cannot find module '.../lib/booking-status.ts'` (ERR_MODULE_NOT_FOUND).

- [ ] **Step 4: Write the implementation**

Create `lib/booking-status.ts`:

```ts
// Pure booking-status rules. No Prisma runtime import: only types, so `node --test` can load it.
import type { StatusTempahan, StatusTernakan } from "@prisma/client";

export const STATUS_LABEL: Record<StatusTempahan, string> = {
  DITERIMA: "Diterima",
  BAYARAN_DITERIMA: "Bayaran Diterima",
  PENYEDIAAN_TERNAKAN: "Penyediaan Ternakan",
  HARI_KORBAN: "Hari Korban",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

const FLOW: StatusTempahan[] = [
  "DITERIMA",
  "BAYARAN_DITERIMA",
  "PENYEDIAAN_TERNAKAN",
  "HARI_KORBAN",
  "SELESAI",
];

/** The only status an admin may advance to; null when there is none (SELESAI / DIBATALKAN). */
export function nextStatus(current: StatusTempahan): StatusTempahan | null {
  const i = FLOW.indexOf(current);
  return i === -1 || i === FLOW.length - 1 ? null : FLOW[i + 1];
}

export function canCancel(status: StatusTempahan): boolean {
  return status !== "SELESAI" && status !== "DIBATALKAN";
}

export interface PeruntukanRow {
  ternakanId: string;
  bilanganBahagian: number;
  ternakanStatus: StatusTernakan;
}

export type ReleasePlan =
  | { ok: true; perTernakan: Map<string, number> }
  | { ok: false; reason: "TERNAKAN_DIPERUNTUKKAN" };

/** How many bahagian to give back to each Ternakan slot when a booking is cancelled. */
export function planRelease(rows: PeruntukanRow[]): ReleasePlan {
  const perTernakan = new Map<string, number>();
  for (const r of rows) {
    if (r.ternakanStatus === "DIPERUNTUKKAN" || r.ternakanStatus === "SELESAI") {
      return { ok: false, reason: "TERNAKAN_DIPERUNTUKKAN" };
    }
    perTernakan.set(r.ternakanId, (perTernakan.get(r.ternakanId) ?? 0) + r.bilanganBahagian);
  }
  return { ok: true, perTernakan };
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `pnpm test`
Expected: `ℹ tests 6`, `ℹ pass 6`, `ℹ fail 0`. (A "Reparsing as ES module" warning is harmless.)

Run: `pnpm exec tsc --noEmit`
Expected: no output.

- [ ] **Step 6: Commit**

```bash
git add lib/booking-status.ts lib/booking-status.test.ts tsconfig.json package.json
git commit -m "feat(admin): pure booking status/release rules with tests" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Audit log table and helper

**Files:**
- Modify: `prisma/schema.prisma` (append model)
- Create (generated): `prisma/migrations/<timestamp>_add_audit_log/migration.sql`
- Create: `lib/audit.ts`

- [ ] **Step 1: Add the model**

Append to the end of `prisma/schema.prisma`:

```prisma

// ----------------------------------------------------------------------------
// Audit log (PRD 13.16): one row per admin data-changing action and admin login.
// Never updated or deleted by application code. The DB-level lock (SELECT+INSERT
// only for the app role) is a deploy step — see the plan's final task.
// ----------------------------------------------------------------------------
model AuditLog {
  id         String   @id @default(cuid())
  createdAt  DateTime @default(now())
  actorId    String
  actorEmail String
  action     String // ADMIN_LOGIN | BOOKING_STATUS_CHANGE | BOOKING_CANCEL
  entityType String // User | Booking
  entityId   String
  details    Json?

  @@index([entityType, entityId])
  @@map("audit_log")
}
```

- [ ] **Step 2: Generate and apply the migration**

Run: `pnpm prisma migrate dev --name add_audit_log`
Expected: "Applying migration `<timestamp>_add_audit_log`", then "Your database is now in sync", and Prisma Client regenerated. This touches the shared Neon DB (additive only).

- [ ] **Step 3: Verify the migration SQL only creates the new table**

Open `prisma/migrations/<timestamp>_add_audit_log/migration.sql`.
Expected: a single `CREATE TABLE "audit_log" (...)`, a `PRIMARY KEY`, and `CREATE INDEX "audit_log_entityType_entityId_idx"`. No `DROP`, no `ALTER` of existing tables. If anything else appears, stop and ask Azhar.

- [ ] **Step 4: Write the helper**

Create `lib/audit.ts`:

```ts
import type { Prisma } from "@prisma/client";

export interface AuditActor {
  id: string;
  email: string;
}

// Accepts the prisma client or a transaction client, so callers can log inside their transaction.
type AuditDb = Pick<Prisma.TransactionClient, "auditLog">;

export interface AuditEntry {
  actor: AuditActor;
  action: "ADMIN_LOGIN" | "BOOKING_STATUS_CHANGE" | "BOOKING_CANCEL";
  entityType: "User" | "Booking";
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
```

- [ ] **Step 5: Type-check**

Run: `pnpm exec tsc --noEmit`
Expected: no output.

- [ ] **Step 6: Commit**

```bash
git add prisma/schema.prisma prisma/migrations lib/audit.ts
git commit -m "feat(admin): audit_log table and writeAudit helper" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Admin access (session role, proxy gate, requireAdmin, promote script, header link)

**Files:**
- Modify: `auth.ts`
- Modify: `proxy.ts`
- Create: `lib/require-admin.ts`
- Create: `prisma/promote-admin.ts`
- Modify: `components/site-header.tsx`

- [ ] **Step 1: Put `role` in the session and log admin logins (`auth.ts`)**

Replace the `declare module "next-auth"` block:

```ts
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
    };
  }
}
```

with:

```ts
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      name?: string | null;
      email?: string | null;
    };
  }
  interface User {
    role?: string;
  }
}
```

Add to the imports at the top:

```ts
import { writeAudit } from "@/lib/audit";
```

In `authorize`, replace:

```ts
        return { id: user.id, name: user.namaPenuh, email: user.emel };
```

with:

```ts
        if (user.role === "ADMIN") {
          await writeAudit(prisma, {
            actor: { id: user.id, email: user.emel },
            action: "ADMIN_LOGIN",
            entityType: "User",
            entityId: user.id,
          });
        }

        return { id: user.id, name: user.namaPenuh, email: user.emel, role: user.role };
```

In the `callbacks`, replace:

```ts
      if (user) token.id = user.id;
```

with:

```ts
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
```

and replace:

```ts
      if (session.user) session.user.id = token.id as string;
```

with:

```ts
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string | undefined) ?? "CUSTOMER";
      }
```

Note: the token only changes at login. A user promoted to ADMIN must sign out and in again; old tokens read as `CUSTOMER`.

- [ ] **Step 2: Gate `/admin/*` in `proxy.ts`**

Replace the whole file with:

```ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";

const PROTECTED_PATHS = ["/pakej-korban", "/tempahan-saya", "/profil"];

function matchesPath(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // Redirect only — every admin page/action re-checks the role against the DB (lib/require-admin.ts).
  if (matchesPath(pathname, "/admin")) {
    if (!req.auth) {
      const loginUrl = new URL("/log-masuk", req.nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (req.auth.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
    return;
  }

  const isProtected = PROTECTED_PATHS.some((path) => matchesPath(pathname, path));
  if (isProtected && !req.auth) {
    const loginUrl = new URL("/log-masuk", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/pakej-korban/:path*", "/tempahan-saya/:path*", "/profil/:path*", "/admin/:path*"],
};
```

- [ ] **Step 3: Create `requireAdmin`**

Create `lib/require-admin.ts`:

```ts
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
```

- [ ] **Step 4: Create the promote script**

Create `prisma/promote-admin.ts`:

```ts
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
```

- [ ] **Step 5: Hide "Portal Admin" from non-admins (`components/site-header.tsx`)**

Directly after the line `const { data: session, status } = useSession();` add:

```ts
  const visibleNavLinks = NAV_LINKS.filter(
    (link) => link.href !== '/admin' || session?.user?.role === 'ADMIN',
  );
```

Then replace both occurrences of `{NAV_LINKS.map((link) => {` (desktop nav and mobile menu) with `{visibleNavLinks.map((link) => {`.

- [ ] **Step 6: Type-check and lint**

Run: `pnpm exec tsc --noEmit`
Expected: no output.
Run: `pnpm exec eslint auth.ts proxy.ts lib components/site-header.tsx prisma`
Expected: 0 errors.

- [ ] **Step 7: Verify the promote script's error paths (no DB writes)**

Run: `pnpm admin:promote`
Expected: `Guna: pnpm admin:promote <emel>` and exit code 1.
Run: `pnpm admin:promote nobody-here@example.invalid`
Expected: `Pengguna tidak dijumpai: nobody-here@example.invalid. …` (read-only query). If Node cannot load the script (import error), run it with `pnpm dlx tsx prisma/promote-admin.ts <emel>` instead and change the `admin:promote` script to that command.

- [ ] **Step 8: Commit**

```bash
git add auth.ts proxy.ts lib/require-admin.ts prisma/promote-admin.ts components/site-header.tsx
git commit -m "feat(admin): role in session, /admin gate, requireAdmin, promote script" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Fix the over-selling race in `allocateBahagian`

**Files:**
- Modify: `app/actions/booking.ts` (the `allocateBahagian` function, currently lines ~99–139)

- [ ] **Step 1: Replace the function**

In `app/actions/booking.ts`, replace everything from the comment line `// Fills open Ternakan slots for this pakej first…` through the closing `}` of `allocateBahagian` with:

```ts
// Fills open Ternakan slots for this pakej first, opening new ones on overflow —
// per the schema's WBS 1.2 assumption (Q3).
// Capacity is claimed with a compare-and-set on bahagianTerjual: if a concurrent booking
// changed the slot after we read it, the update matches 0 rows and we re-read instead of
// over-selling.
async function allocateBahagian(
  tx: Prisma.TransactionClient,
  pakejId: string,
  bookingId: string,
  bahagianDiperlukan: number,
) {
  let baki = bahagianDiperlukan;
  let retries = 0;

  while (baki > 0) {
    let slot = await tx.ternakan.findFirst({
      where: { pakejId, status: "DIBUKA" },
      orderBy: { createdAt: "asc" },
    });

    if (!slot) {
      slot = await tx.ternakan.create({
        data: { pakejId, status: "DIBUKA" },
      });
    }

    const ambil = Math.min(slot.bahagianMaksimum - slot.bahagianTerjual, baki);

    if (ambil <= 0) {
      // Slot is actually full but still marked open — close it and look again.
      await tx.ternakan.update({ where: { id: slot.id }, data: { status: "PENUH" } });
      continue;
    }

    const claimed = await tx.ternakan.updateMany({
      where: { id: slot.id, status: "DIBUKA", bahagianTerjual: slot.bahagianTerjual },
      data: { bahagianTerjual: { increment: ambil } },
    });
    if (claimed.count === 0) {
      if (++retries > 10) {
        throw new Error("Gagal memperuntukkan bahagian — sila cuba lagi.");
      }
      continue;
    }

    await tx.peruntukanBahagian.create({
      data: { bookingId, ternakanId: slot.id, bilanganBahagian: ambil },
    });

    await tx.ternakan.updateMany({
      where: { id: slot.id, bahagianTerjual: { gte: slot.bahagianMaksimum } },
      data: { status: "PENUH" },
    });

    baki -= ambil;
  }
}
```

- [ ] **Step 2: Type-check and lint**

Run: `pnpm exec tsc --noEmit`
Expected: no output.
Run: `pnpm exec eslint app/actions/booking.ts`
Expected: 0 errors.

- [ ] **Step 3: Verify normal booking and overflow still allocate correctly (dev server)**

Start the dev server (`pnpm dev`), log in as a normal customer, and create two bookings on the same grade: first 5 bahagian, then 4 bahagian (overflow 2 into a new slot). Then in the browser (or `pnpm prisma studio`) check `ternakan` for that grade:
Expected: one slot with `bahagianTerjual = 7`, `status = PENUH`, and a second slot with `bahagianTerjual = 2`, `status = DIBUKA`; `peruntukan_bahagian` rows for the second booking are 2 and 2. (If the grade already had sold bahagian from earlier tests, adjust the numbers accordingly — the invariant is `bahagianTerjual` ≤ 7 and PENUH exactly at 7.)

- [ ] **Step 4: Commit**

```bash
git add app/actions/booking.ts
git commit -m "fix(booking): claim Ternakan capacity atomically to stop over-selling" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Admin booking queries and actions

**Files:**
- Create: `lib/admin-bookings.ts`
- Create: `app/actions/admin-booking.ts`

- [ ] **Step 1: Create the read queries**

Create `lib/admin-bookings.ts`:

```ts
import type { Prisma, StatusTempahan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STATUS_LABEL } from "@/lib/booking-status";

export const PAGE_SIZE = 25;

const STATUS_VALUES = Object.keys(STATUS_LABEL) as StatusTempahan[];

export interface BookingListParams {
  q?: string;
  status?: string;
  page?: number;
}

/** Callers must have passed requireAdmin() first. */
export async function listBookings({ q, status, page = 1 }: BookingListParams) {
  const where: Prisma.BookingWhereInput = {};

  const term = q?.trim();
  if (term) {
    where.OR = [
      { noTempahan: { contains: term, mode: "insensitive" } },
      { user: { namaPenuh: { contains: term, mode: "insensitive" } } },
      { user: { emel: { contains: term, mode: "insensitive" } } },
    ];
  }
  if (status && (STATUS_VALUES as string[]).includes(status)) {
    where.status = status as StatusTempahan;
  }

  const safePage = Math.max(1, Math.floor(page) || 1);
  const [total, rows] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      include: {
        user: { select: { namaPenuh: true, emel: true } },
        pakej: { select: { namaGred: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (safePage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return { rows, total, page: safePage, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Callers must have passed requireAdmin() first. */
export async function getBookingDetail(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: { select: { namaPenuh: true, emel: true, noTelefon: true } },
      pakej: true,
      peserta: true,
      payments: true,
      peruntukan: { include: { ternakan: true } },
    },
  });
  if (!booking) return null;

  const audit = await prisma.auditLog.findMany({
    where: { entityType: "Booking", entityId: bookingId },
    orderBy: { createdAt: "desc" },
  });

  return { booking, audit };
}
```

- [ ] **Step 2: Create the Server Actions**

Create `app/actions/admin-booking.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { writeAudit } from "@/lib/audit";
import { canCancel, nextStatus, planRelease } from "@/lib/booking-status";

type ActionResult = { ok: true } | { ok: false; error: { code: string; message: string } };

function fail(code: string, message: string): ActionResult {
  return { ok: false, error: { code, message } };
}

const FORBIDDEN = () => fail("FORBIDDEN", "Akses ditolak.");
const SERVER_ERROR = () => fail("SERVER_ERROR", "Ralat pelayan. Sila cuba lagi.");

function refresh(bookingId: string) {
  revalidatePath("/admin");
  revalidatePath(`/admin/tempahan/${bookingId}`);
}

export async function advanceBookingStatus(bookingId: string): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return FORBIDDEN();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResult> => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        select: { status: true },
      });
      if (!booking) return fail("NOT_FOUND", "Tempahan tidak dijumpai.");

      const next = nextStatus(booking.status);
      if (!next) return fail("NO_NEXT_STATUS", "Status ini tidak boleh dimajukan lagi.");

      // Only update if the status is still what we read (guards against a concurrent change).
      const updated = await tx.booking.updateMany({
        where: { id: bookingId, status: booking.status },
        data: { status: next },
      });
      if (updated.count === 0) {
        return fail("CONFLICT", "Status tempahan baru sahaja berubah. Sila muat semula halaman.");
      }

      await writeAudit(tx, {
        actor,
        action: "BOOKING_STATUS_CHANGE",
        entityType: "Booking",
        entityId: bookingId,
        details: { from: booking.status, to: next },
      });
      return { ok: true };
    });

    if (result.ok) refresh(bookingId);
    return result;
  } catch (err) {
    console.error("[advanceBookingStatus]", err);
    return SERVER_ERROR();
  }
}

export async function cancelBooking(bookingId: string): Promise<ActionResult> {
  const actor = await requireAdmin();
  if (!actor) return FORBIDDEN();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResult> => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { peruntukan: { include: { ternakan: { select: { status: true } } } } },
      });
      if (!booking) return fail("NOT_FOUND", "Tempahan tidak dijumpai.");
      if (!canCancel(booking.status)) {
        return fail("NOT_CANCELLABLE", "Tempahan ini tidak boleh dibatalkan.");
      }

      const plan = planRelease(
        booking.peruntukan.map((p) => ({
          ternakanId: p.ternakanId,
          bilanganBahagian: p.bilanganBahagian,
          ternakanStatus: p.ternakan.status,
        })),
      );
      if (!plan.ok) {
        return fail(
          "TERNAKAN_DIPERUNTUKKAN",
          "Tempahan ini sudah diperuntukkan kepada ternakan sebenar dan tidak boleh dibatalkan di sini.",
        );
      }

      const marked = await tx.booking.updateMany({
        where: { id: bookingId, status: booking.status },
        data: { status: "DIBATALKAN" },
      });
      if (marked.count === 0) {
        return fail("CONFLICT", "Status tempahan baru sahaja berubah. Sila muat semula halaman.");
      }

      for (const [ternakanId, bahagian] of plan.perTernakan) {
        await tx.ternakan.update({
          where: { id: ternakanId },
          data: { bahagianTerjual: { decrement: bahagian } },
        });
        // A full slot has room again once bahagian are released.
        await tx.ternakan.updateMany({
          where: { id: ternakanId, status: "PENUH" },
          data: { status: "DIBUKA" },
        });
      }
      await tx.peruntukanBahagian.deleteMany({ where: { bookingId } });

      await writeAudit(tx, {
        actor,
        action: "BOOKING_CANCEL",
        entityType: "Booking",
        entityId: bookingId,
        details: { fromStatus: booking.status, released: Object.fromEntries(plan.perTernakan) },
      });
      return { ok: true };
    });

    if (result.ok) refresh(bookingId);
    return result;
  } catch (err) {
    console.error("[cancelBooking]", err);
    return SERVER_ERROR();
  }
}
```

- [ ] **Step 3: Type-check and lint**

Run: `pnpm exec tsc --noEmit`
Expected: no output.
Run: `pnpm exec eslint lib/admin-bookings.ts app/actions/admin-booking.ts`
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add lib/admin-bookings.ts app/actions/admin-booking.ts
git commit -m "feat(admin): booking list/detail queries and advance/cancel actions" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Admin UI (ledger, detail page, actions, shell)

**Files:**
- Create: `components/admin-booking-actions.tsx`
- Create: `components/admin-booking-ledger.tsx`
- Create: `app/admin/tempahan/[bookingId]/page.tsx`
- Modify: `app/admin/page.tsx`
- Modify: `components/admin-dashboard-mock.tsx`

- [ ] **Step 1: Create the client action buttons**

Create `components/admin-booking-actions.tsx`:

```tsx
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { advanceBookingStatus, cancelBooking } from '@/app/actions/admin-booking';

type Result = { ok: true } | { ok: false; error: { message: string } };

export function AdminBookingActions({
  bookingId,
  nextLabel,
  canCancel,
}: {
  bookingId: string;
  nextLabel: string | null;
  canCancel: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<Result>) {
    setError(null);
    startTransition(async () => {
      const res = await action();
      if (!res.ok) setError(res.error.message);
      router.refresh();
    });
  }

  function onCancel() {
    const sure = window.confirm(
      'Batalkan tempahan ini? Bahagian akan dilepaskan semula. Pemulangan wang perlu diuruskan secara manual.',
    );
    if (sure) run(() => cancelBooking(bookingId));
  }

  if (!nextLabel && !canCancel) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {nextLabel && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => advanceBookingStatus(bookingId))}
            className="rounded-lg bg-primary px-3.5 py-2 text-xs font-bold text-on-primary disabled:opacity-50"
          >
            Majukan ke &ldquo;{nextLabel}&rdquo;
          </button>
        )}
        {canCancel && (
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className="rounded-lg border border-error/40 px-3.5 py-2 text-xs font-bold text-error disabled:opacity-50"
          >
            Batalkan Tempahan
          </button>
        )}
      </div>
      {error && <p className="text-xs font-semibold text-error">{error}</p>}
    </div>
  );
}
```

- [ ] **Step 2: Create the ledger (server component)**

Create `components/admin-booking-ledger.tsx`:

```tsx
import Link from 'next/link';
import { STATUS_LABEL } from '@/lib/booking-status';
import type { listBookings } from '@/lib/admin-bookings';

type Ledger = Awaited<ReturnType<typeof listBookings>>;

export function AdminBookingLedger({
  rows,
  total,
  page,
  pageCount,
  q,
  status,
}: Ledger & { q: string; status: string }) {
  const pageHref = (p: number) => {
    const sp = new URLSearchParams({ tab: 'tempahan', page: String(p) });
    if (q) sp.set('q', q);
    if (status) sp.set('status', status);
    return `/admin?${sp.toString()}`;
  };

  return (
    <div className="space-y-4 rounded-3xl border border-outline-variant/30 bg-surface p-5 shadow-sm">
      <form method="get" action="/admin" className="flex flex-col gap-2 sm:flex-row">
        <input type="hidden" name="tab" value="tempahan" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Cari no. tempahan, nama atau emel…"
          className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
        />
        <select
          name="status"
          defaultValue={status}
          className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
        >
          <option value="">Semua status</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-on-primary">
          Cari
        </button>
      </form>

      <p className="text-xs text-on-surface-variant">{total} tempahan</p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead>
            <tr className="border-b border-outline-variant/30 text-[11px] uppercase text-on-surface-variant">
              <th className="py-2 pr-3">No. Tempahan</th>
              <th className="py-2 pr-3">Pelanggan</th>
              <th className="py-2 pr-3">Pakej</th>
              <th className="py-2 pr-3">Bahagian</th>
              <th className="py-2 pr-3">Jumlah</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2">Tarikh</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-on-surface-variant">
                  Tiada tempahan dijumpai.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-outline-variant/20">
                <td className="py-2.5 pr-3 font-mono font-bold text-primary">
                  <Link href={`/admin/tempahan/${r.id}`} className="hover:underline">
                    {r.noTempahan}
                  </Link>
                </td>
                <td className="py-2.5 pr-3">
                  <div className="font-semibold text-on-surface">{r.user.namaPenuh}</div>
                  <div className="text-on-surface-variant">{r.user.emel}</div>
                </td>
                <td className="py-2.5 pr-3">{r.pakej.namaGred}</td>
                <td className="py-2.5 pr-3">{r.jumlahBahagian}</td>
                <td className="py-2.5 pr-3">RM {Number(r.jumlahHarga).toLocaleString('ms-MY')}</td>
                <td className="py-2.5 pr-3 font-bold">{STATUS_LABEL[r.status]}</td>
                <td className="py-2.5">{r.createdAt.toLocaleDateString('ms-MY')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs">
        {page > 1 ? (
          <Link href={pageHref(page - 1)} className="font-bold text-primary hover:underline">
            &larr; Sebelumnya
          </Link>
        ) : (
          <span />
        )}
        <span className="text-on-surface-variant">
          Halaman {page} / {pageCount}
        </span>
        {page < pageCount ? (
          <Link href={pageHref(page + 1)} className="font-bold text-primary hover:underline">
            Seterusnya &rarr;
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create the detail page**

Create `app/admin/tempahan/[bookingId]/page.tsx`:

```tsx
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AdminBookingActions } from '@/components/admin-booking-actions';
import { getBookingDetail } from '@/lib/admin-bookings';
import { canCancel, nextStatus, STATUS_LABEL } from '@/lib/booking-status';
import { requireAdmin } from '@/lib/require-admin';

export const metadata = { title: 'Butiran Tempahan — Portal Admin' };

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  if (!(await requireAdmin())) redirect('/');

  const { bookingId } = await params;
  const detail = await getBookingDetail(bookingId);
  if (!detail) notFound();
  const { booking, audit } = detail;
  const next = nextStatus(booking.status);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/admin?tab=tempahan" className="mb-4 inline-block text-xs font-bold text-primary hover:underline">
        &larr; Kembali ke Lejar Tempahan
      </Link>

      <div className="space-y-6 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-on-surface">{booking.noTempahan}</h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              {booking.pakej.namaGred} &middot; {booking.jumlahBahagian} bahagian &middot; RM{' '}
              {Number(booking.jumlahHarga).toLocaleString('ms-MY')}
            </p>
          </div>
          <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-on-primary">
            {STATUS_LABEL[booking.status]}
          </span>
        </div>

        <AdminBookingActions
          bookingId={booking.id}
          nextLabel={next ? STATUS_LABEL[next] : null}
          canCancel={canCancel(booking.status)}
        />

        <Section title="Pelanggan">
          <p className="text-sm font-semibold text-on-surface">{booking.user.namaPenuh}</p>
          <p className="text-xs text-on-surface-variant">
            {booking.user.emel} &middot; {booking.user.noTelefon}
          </p>
        </Section>

        <Section title="Peserta">
          {booking.peserta.map((p) => (
            <p key={p.id} className="text-sm text-on-surface">
              {p.namaPeserta}
              {p.untukSiapa ? <span className="text-on-surface-variant"> &middot; {p.untukSiapa}</span> : null}
            </p>
          ))}
        </Section>

        <Section title="Bayaran">
          {booking.payments.map((p) => (
            <p key={p.id} className="text-sm text-on-surface">
              {p.kaedahBayaran} &middot; RM {Number(p.jumlah).toLocaleString('ms-MY')} &middot;{' '}
              <span className="font-bold">{p.status}</span>
            </p>
          ))}
        </Section>

        <Section title="Peruntukan Ternakan">
          {booking.peruntukan.length === 0 && (
            <p className="text-xs text-on-surface-variant">Tiada (tempahan dibatalkan atau belum diperuntukkan).</p>
          )}
          {booking.peruntukan.map((p) => (
            <p key={p.id} className="text-sm text-on-surface">
              {p.bilanganBahagian} bahagian &middot; slot {p.ternakan.kodTernakan ?? p.ternakanId.slice(-6)} (
              {p.ternakan.status}, {p.ternakan.bahagianTerjual}/{p.ternakan.bahagianMaksimum})
            </p>
          ))}
        </Section>

        <Section title="Sejarah Audit">
          {audit.length === 0 && <p className="text-xs text-on-surface-variant">Belum ada tindakan admin.</p>}
          {audit.map((a) => (
            <p key={a.id} className="text-xs text-on-surface">
              <span className="font-mono">{a.createdAt.toLocaleString('ms-MY')}</span> &middot; {a.actorEmail}{' '}
              &middot; <span className="font-bold">{a.action}</span>
              {a.details ? <span className="font-mono text-on-surface-variant"> {JSON.stringify(a.details)}</span> : null}
            </p>
          ))}
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 text-xs font-bold uppercase text-on-surface-variant">{title}</h2>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}
```

- [ ] **Step 4: Make `/admin` a gated server page feeding the ledger**

Replace the whole of `app/admin/page.tsx` with:

```tsx
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminBookingLedger } from '@/components/admin-booking-ledger';
import { AdminDashboardMock } from '@/components/admin-dashboard-mock';
import { listBookings } from '@/lib/admin-bookings';
import { requireAdmin } from '@/lib/require-admin';

export const metadata: Metadata = {
  title: 'Portal Admin',
  description: 'Portal Admin Mudah Korban — Lejar Tempahan sebenar; tab lain masih paparan contoh.',
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string; status?: string; page?: string }>;
}) {
  if (!(await requireAdmin())) redirect('/');

  const sp = await searchParams;
  const q = sp.q ?? '';
  const status = sp.status ?? '';
  const ledger = await listBookings({ q, status, page: Number(sp.page) || 1 });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <AdminDashboardMock
        initialTab={sp.tab === 'tempahan' ? 'tempahan' : 'kpi'}
        tempahanSlot={<AdminBookingLedger {...ledger} q={q} status={status} />}
      />
    </div>
  );
}
```

- [ ] **Step 5: Wire the shell (`components/admin-dashboard-mock.tsx`)**

a) Replace the imports and TABS/TabId/component signature. Change:

```tsx
import { useState } from 'react';
import Link from 'next/link';
```

to:

```tsx
import { useState, type ReactNode } from 'react';
import Link from 'next/link';
```

b) Remove the fake count on the real tab. Change:

```tsx
  { id: 'tempahan', label: 'Lejar Tempahan', icon: 'receipt_long', count: 3 },
```

to:

```tsx
  { id: 'tempahan', label: 'Lejar Tempahan', icon: 'receipt_long' },
```

c) Change:

```tsx
type TabId = (typeof TABS)[number]['id'];

export function AdminDashboardMock() {
  const [activeTab, setActiveTab] = useState<TabId>('kpi');
```

to:

```tsx
export type TabId = (typeof TABS)[number]['id'];

export function AdminDashboardMock({
  initialTab = 'kpi',
  tempahanSlot,
}: {
  initialTab?: TabId;
  tempahanSlot?: ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);
```

d) Replace the banner paragraph:

```tsx
        <p>
          <strong>Mockup sementara.</strong> Ini paparan visual sahaja dengan data contoh (static)
          — belum bersambung ke pangkalan data sebenar, belum ada kawalan akses peranan admin.
          Admin Portal sebenar (WBS 12) belum dibina.
        </p>
```

with:

```tsx
        <p>
          <strong>Data campuran.</strong> Tab <strong>Lejar Tempahan</strong> menggunakan data
          sebenar. Papan Pemuka KPI dan tab lain masih paparan visual dengan <strong>data contoh</strong>{' '}
          (static) — belum bersambung ke pangkalan data. Hanya admin boleh melihat halaman ini.
        </p>
```

e) Change the header badge text `Paparan Mockup — Data Contoh` to `KPI & tab lain: Data Contoh`.

f) Replace the tab-render line:

```tsx
      {activeTab === 'kpi' ? <KpiTab /> : <PlaceholderTab label={TABS.find((t) => t.id === activeTab)!.label} />}
```

with:

```tsx
      {activeTab === 'kpi' ? (
        <KpiTab />
      ) : activeTab === 'tempahan' && tempahanSlot ? (
        tempahanSlot
      ) : (
        <PlaceholderTab label={TABS.find((t) => t.id === activeTab)!.label} />
      )}
```

g) Mark KPI visibly as sample data. In `KpiTab`, change:

```tsx
    <div className="space-y-6">
      {/* Key Metric Grid */}
```

to:

```tsx
    <div className="space-y-6">
      <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
        Data contoh
      </span>
      {/* Key Metric Grid */}
```

- [ ] **Step 6: Type-check and lint**

Run: `pnpm exec tsc --noEmit`
Expected: no output.
Run: `pnpm exec eslint app components lib`
Expected: 0 errors (the two pre-existing `app/layout.tsx` font warnings are fine).

- [ ] **Step 7: Commit**

```bash
git add components/admin-booking-actions.tsx components/admin-booking-ledger.tsx "app/admin/tempahan/[bookingId]/page.tsx" app/admin/page.tsx components/admin-dashboard-mock.tsx
git commit -m "feat(admin): real Lejar Tempahan list/detail with advance and cancel" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 7: End-to-end verification (dev server, browser)

**Files:** none (verification only; fix and re-commit if anything fails).

Preconditions: `pnpm dev` running (use `preview_start` with `mudahkorban-dev`); two accounts registered on the site — one customer, one that will be the admin (can be the same person's second email).

- [ ] **Step 1: Logged-out access is redirected**

Open `http://localhost:3000/admin` while logged out.
Expected: redirected to `/log-masuk?callbackUrl=/admin`. Same for `/admin/tempahan/anything`.

- [ ] **Step 2: A normal customer is redirected home and sees no admin link**

Log in as the customer, open `/admin`.
Expected: redirected to `/`. The nav bar (desktop and mobile menu) shows no "Portal Admin" link.

- [ ] **Step 3: Promote the admin and log in again**

Run: `pnpm admin:promote <admin-email>`
Expected: `<email> kini ADMIN. …`
Sign out, sign in as that user.
Expected: "Portal Admin" appears in the nav; `/admin` loads with the "Data campuran" banner; the Lejar Tempahan tab lists real bookings (use `?tab=tempahan`, or click the tab); the KPI tab shows the "Data contoh" chip. In Prisma Studio (`pnpm prisma studio`) `audit_log` has one `ADMIN_LOGIN` row for this user.

- [ ] **Step 4: Search, filter, pagination**

In Lejar Tempahan search by part of a booking number, a customer name, and an email; filter by status.
Expected: results narrow correctly; "Tiada tempahan dijumpai." when nothing matches; page links preserve `q`/`status`.

- [ ] **Step 5: Advance a status**

Open a `BAYARAN_DITERIMA` (or `DITERIMA`) booking detail, click "Majukan ke …".
Expected: status badge and button label move one step; "Sejarah Audit" shows a `BOOKING_STATUS_CHANGE` row with `{"from":…,"to":…}`. On a `SELESAI` or `DIBATALKAN` booking there is no advance button.

- [ ] **Step 6: Cancel releases bahagian**

Note a booking's slot counts in the "Peruntukan Ternakan" section (e.g. `7/7 PENUH`). Click "Batalkan Tempahan", confirm.
Expected: status `Dibatalkan`; "Peruntukan Ternakan" now empty; in Prisma Studio the `ternakan` row's `bahagianTerjual` dropped by this booking's bahagian and a former `PENUH` slot is `DIBUKA`; the `peruntukan_bahagian` rows for the booking are gone; `audit_log` has a `BOOKING_CANCEL` row with `released`. The cancel and advance buttons are gone for that booking.

- [ ] **Step 7: A non-admin cannot call the actions**

Demote check: in Prisma Studio set the admin's `role` back to `CUSTOMER` (do not log out). Click "Majukan" on any booking page already open.
Expected: error text "Akses ditolak." and no change. (This proves the DB-level check, not just the JWT.) Restore the role to `ADMIN` afterwards if you want to keep working.

- [ ] **Step 8: Final checks and commit**

Run: `pnpm test && pnpm exec tsc --noEmit && pnpm exec eslint app components lib prisma`
Expected: 6 tests pass, no tsc output, 0 lint errors.
Run: `git status --short`
Expected: clean (all work committed in earlier tasks). If a verification fix was needed, commit it:

```bash
git add -A
git commit -m "fix(admin): adjustments from end-to-end verification" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Deploy notes (not executed in this plan)

1. **Migration:** the `audit_log` table already exists on the shared Neon DB from Task 2. If production ever uses a separate DB, run `pnpm prisma migrate deploy` against it before deploying.
2. **Audit immutability (PRD 13.16):** on Neon, after deploy run, as the DB owner, with the application's role name:
   ```sql
   REVOKE UPDATE, DELETE, TRUNCATE ON audit_log FROM <app_role>;
   ```
   Confirm `INSERT` and `SELECT` still work (log in as an admin once and view a booking detail).
3. **First admin on production:** register on `https://mudahkorban.rampai.my`, then run `pnpm admin:promote <email>` with production `DATABASE_URL`, then sign out/in.
4. **Seed from the corrections round** (flyer prices) is still pending and independent of this work.

## Spec coverage check

- Access (role in JWT/session, proxy gate, `requireAdmin` fresh DB check, promote script, nav link) → Task 3.
- Audit log (model, helper, `ADMIN_LOGIN`, `BOOKING_STATUS_CHANGE`, `BOOKING_CANCEL`, in-transaction) → Tasks 2, 3, 5.
- Booking list (pagination, search, status filter), detail (customer, pakej, peserta, payments, Ternakan allocation, audit history) → Tasks 5, 6.
- Forward-one-step status + cancel with release, guarded cases → Tasks 1, 5.
- Over-selling race fix → Task 4.
- Shell kept, only Lejar Tempahan real, KPI labelled "data contoh" → Task 6.
- Friendly errors → Task 5 (`fail(...)`, try/catch).
- Tests (`nextStatus`, release arithmetic) + manual check → Tasks 1, 7.
- DB-level audit lock → Deploy notes.
