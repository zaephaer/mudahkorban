# Admin Portal — Slice 1: Foundation + Booking Management

Date: 2026-10-31 · Status: approved by Azhar, pending written-spec review
Source of requirements: `Claude outputs/prd_korban_pij.md` (v2.0) §2 (single Admin role),
modules #4 (Pengurusan Tempahan) and #10 (Log Audit), decision 13.16; `docs/API_CONTRACT.md` §10.

## Goal

Replace the static `/admin` mockup's "Lejar Tempahan" tab with a real, access-controlled booking
manager, and close the hole that `/admin` is currently open to anyone with the link.

## Backlog context (this spec is item 1+2 of 7)

1. Foundation: admin role + access control (**this spec**)
2. Booking management (**this spec**)
3. Ternakan allocation ("Peruntukan Ternakan")
4. Payment reconciliation (blocked in practice by gateway choice B1)
5. Agihan report + Excel/PDF export
6. KPI dashboard on real data
7. Korban Prihatin admin, H-14 refund tab, customer "Mohon Batal" flow

## Decisions (confirmed with Azhar)

| Topic | Decision |
|---|---|
| Roles | One `ADMIN` role only (PRD §2). No permission matrix. |
| Audit log | Included in this slice. Postgres-level UPDATE/DELETE lock is applied at deploy time, not in code. |
| First admin | `prisma/promote-admin.ts <email>` sets `role = ADMIN` on an already-registered user. |
| Cancel | Releases the booking's bahagian back to the pool (one transaction). Refunds stay manual, outside the app. |
| Status rules | Forward one step at a time, or cancel. |
| `/admin` UI | Keep the existing tab shell. Only "Lejar Tempahan" becomes real; KPI stays static, labelled "data contoh"; other tabs remain placeholders. |
| Over-selling race | `allocateBahagian` race is fixed in this change (shares counters with cancel). |

## Design

### 1. Access

- Put `role` in the JWT and `Session.user` (`auth.ts`; today only id/name/email).
- `proxy.ts`: add `/admin/:path*` to matcher. Not logged in → `/log-masuk?callbackUrl=…`;
  logged in but not `ADMIN` → `/`.
- `lib/require-admin.ts` → `requireAdmin()`: reads the user's role **fresh from the DB** and
  returns `{ id, email }` or an `FORBIDDEN` `ActionResult`. Called first in every admin Server
  Action and admin page. Proxy handles redirects only; it is not the security boundary.
- `prisma/promote-admin.ts <email>`: sets `role = "ADMIN"`; errors if the email is unknown.
- Header "Portal Admin" nav link (desktop and mobile) shown only when the session role is `ADMIN`.

### 2. Audit log

New model (migration):

```
AuditLog { id, createdAt, actorId, actorEmail, action, entityType, entityId, details Json? }  // @@map("audit_log")
```

- `lib/audit.ts` → `writeAudit(tx, { actor, action, entityType, entityId, details })`, always
  called inside the same transaction as the change it records.
- Actions logged: `ADMIN_LOGIN` (written from the Credentials `authorize` when the user is an
  admin), `BOOKING_STATUS_CHANGE`, `BOOKING_CANCEL`. Views and lists are not logged (PRD 13.16).
- No update/delete code path exists for audit rows. DB-level lock (SELECT+INSERT only for the
  app role) is a deploy step, documented in the plan.

### 3. Booking management

Files: `app/admin/page.tsx` (existing), `app/admin/tempahan/[bookingId]/page.tsx` (new),
`app/actions/admin-booking.ts` (new), `lib/booking-status.ts` (new, pure).

- **List** (Lejar Tempahan tab): server-side pagination (25/page), search by `noTempahan`,
  customer name or email, status filter, newest first. Columns: no. tempahan, customer,
  pakej, bahagian, jumlah, status, tarikh.
- **Detail**: customer, pakej, peserta, payments, Ternakan allocation, and audit history for
  that booking.
- **Status change** `advanceBookingStatus(bookingId)`: moves to `nextStatus(current)`:
  `DITERIMA → BAYARAN_DITERIMA → PENYEDIAAN_TERNAKAN → HARI_KORBAN → SELESAI`. `SELESAI` and
  `DIBATALKAN` have no next step. Audit entry records from/to.
- **Cancel** `cancelBooking(bookingId)`, one transaction:
  1. Reject if status is `SELESAI` or `DIBATALKAN`, or any allocated Ternakan is
     `DIPERUNTUKKAN`/`SELESAI`.
  2. For each `PeruntukanBahagian` of the booking: atomically decrement
     `Ternakan.bahagianTerjual` by `bilanganBahagian`; reopen a `PENUH` slot to `DIBUKA`.
  3. Delete the booking's `PeruntukanBahagian` rows (the released amounts are kept in the audit
     entry's `details`).
  4. Set booking status `DIBATALKAN`.
  5. `writeAudit(…)`.
- **Concurrency**: `allocateBahagian` (customer booking) is changed to claim capacity with an
  atomic conditional update (`updateMany` where `bahagianTerjual + ambil <= bahagianMaksimum`)
  inside the transaction instead of read-then-write, removing the over-sell race. Cancel uses
  atomic decrements.
- **Errors**: admin actions return `{ ok:false, error:{ code, message } }` with Malay messages
  (same `ActionResult` shape as `booking.ts`); no raw DB errors reach the UI.

### 4. Out of scope

Ternakan allocation, payment reconciliation, reports/export, real KPIs, customer "Mohon Batal",
refund recording, user management, Korban Prihatin, role tiers, DB-level audit lock (deploy-time).

## Testing

- No test framework exists in the repo; add none. One `node --test` file
  (`lib/booking-status.test.ts`) covering `nextStatus` and the cancel release arithmetic as a
  pure helper (`computeRelease(slots, peruntukan)`), runnable with `node --test`.
- Manual browser check (dev server): non-admin and logged-out access to `/admin` is redirected;
  admin sees the list; advance a status; cancel a booking and confirm Ternakan counts and the
  audit row.
- Before writing code, read the Next.js 16 docs under `node_modules/next/dist/docs/` for
  `proxy.ts` and Server Actions (per `AGENTS.md`).

## Open items for the plan stage

- Exact `details` JSON shape per audit action.
- Whether `ADMIN_LOGIN` logging in `authorize` needs a DB write on every admin sign-in
  (expected: yes, one insert).
