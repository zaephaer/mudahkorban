@AGENTS.md

# Mudah Korban — Project Context for Claude Code

> Last updated 2026-12-09 (replaces the 2026-12-06 snapshot). The "what exists" section below
> was checked against the code on that date. It is still a snapshot: verify anything
> load-bearing against the code, the Google Sheet, or Azhar before relying on it.

## What this is

"Mudah Korban" is a Korban/Qurban booking web app for **PIJ Ventures** (formerly PIJ
Manufacturing, PIJM), built solo by Azhar. Two programs:

- **Korban Barakah**: public, grade/package-based booking of bahagian (1 lembu = 7 bahagian),
  with instalment payment planned.
- **Korban Prihatin**: flat-rate, salary-deducted enrolment for company staff. Schema only, no UI.

UI copy is Bahasa Malaysia. Program year is **1448H**, Hari Raya Haji **17 Mei 2027**, booking
deadline **1 Mei 2027** (constants in `lib/installment-calculator.ts`).

## Stack

- Next.js **16.5.3** App Router, React 19.2.8, TypeScript 5, Node **>= 24**, pnpm
- Next 16 renamed middleware: route protection lives in **`proxy.ts`**, not `middleware.ts`.
  Read `node_modules/next/dist/docs/` before using Next APIs (see AGENTS.md).
- Tailwind CSS **v4**, CSS-first theme via `@theme inline` in `app/globals.css`, no
  `tailwind.config.js`. Material-3-style tokens (`bg-primary`, `text-on-surface`,
  `bg-surface-container-low`, `text-error`, ...). Pitfall: never give a raw `:root` variable and
  its `@theme inline` remap the same name; it creates a circular `var()` that silently breaks the
  colour with no build error.
- Prisma **7.10.0** + PostgreSQL through `@prisma/adapter-pg` (`lib/prisma.ts`). The DB URL for
  Migrate lives in `prisma.config.ts` (Prisma 7), not in `schema.prisma`. `.env` needs
  `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `AUTH_SECRET`; see `.env.example`.
- Auth.js v5 (`next-auth` beta), **Credentials provider, email + password** (bcrypt), JWT
  sessions carrying `id` and `role` (`auth.ts`). Not email OTP, despite older docs.
- Path alias `@/*` → repo root (`@/components/...`, `@/lib/...`).

## Commands

```
pnpm dev                              # http://localhost:3000
pnpm test                             # node --test "lib/**/*.test.ts"
pnpm lint
pnpm exec tsc --noEmit                # needs one `pnpm dev` run first to generate route types
pnpm exec prisma migrate dev --name <change>   # after editing schema.prisma; commit the folder
pnpm exec prisma migrate deploy       # apply migrations (every environment, before new code)
node prisma/seed.ts                   # seed/refresh the 4 Barakah packages (idempotent)
pnpm admin:promote <email>            # make a registered user ADMIN (they must sign in again)
```

## What exists in code (checked 2026-12-09)

| Area | State |
|---|---|
| Content pages (`/`, `/tentang-kami`, `/cara-korban`, `/soalan-lazim`, `/hubungi-kami`, `/notis-pdpa`) | Built. Copy follows the client PDF/flyer but is not confirmed final; `/notis-pdpa` is marked DRAF. |
| Register / login / profile (`/daftar`, `/log-masuk`, `/profil`) | Built (`app/actions/auth.ts`, `app/actions/profile.ts`). |
| Payment | **Stub.** `initiatePayment` marks the booking paid instantly. Gateway not chosen (B1). |
| Email | **Stub.** Logged to the server console. |
| Customer portal (`/tempahan-saya`, `/tempahan-saya/[id]`) | Built: list and detail with status stepper. |
| "Daftar Minat" lead form (homepage, `/hubungi-kami`) | Built: saved to `PendaftaranMinat`. |
| Admin `/admin` | Real tabs: **Lejar Tempahan** (search, advance status, cancel) and **Minat Konsultasi** (leads, mark contacted). The **Stok & Ternakan** tab is also real (stock per grade, tag numbers). The sample-data tabs (KPI dashboard and others) were removed 2026-12-22; build a real dashboard once toyyibPay is live. |
| Katalog `/katalog` (booking) | The single real catalogue and booking flow: filters by grade and Bahagian/Seekor, stock status, booking form → `createBooking`. `/pakej-korban` permanently redirects here. Seekor booking at the per-ekor price; Bahagian 1-6; peserta <= bahagian. No instalment option yet. Grade data and images in `lib/gred.ts` (placeholder photos; real ones pending from PIJV). |
| Stock | Per-grade stock: `Pakej.stokEkor` (null = unlimited, otherwise minimum 1; 0 is not allowed, Azhar 2026-12-22); `Pakej.aktif = false` = sales closed by the admin (Tutup Jualan), shown greyed out as "Jualan Ditutup"; `bilanganTernakan` is a compare-and-set counter. |
| Korban Prihatin, e-Sijil, invoices/IFCA, analytics | Not built (schema only for Prihatin, e-Sijil and Invois). |

## Where things live

- `docs/API_CONTRACT.md`: the intended frontend⇄backend contract for every Phase 1 action.
  **Read it before building a Server Action or Route Handler.** Search "BLOCKED" and "DEFERRED".
- `docs/superpowers/`: the admin slice 1 design spec and implementation plan (2026-10-31).
- `prisma/schema.prisma`: all models. `StatusTempahan`: `DITERIMA → BAYARAN_DITERIMA →
  PENYEDIAAN_TERNAKAN → HARI_KORBAN → SELESAI`, or `DIBATALKAN`. Many fields carry
  `ASSUMPTION (Qn)` comments: these are open questions for the client, not settled rules.
- `prisma/sql/audit-log-lock.sql`: makes `audit_log` append-only. Apply once at go-live.
- `app/actions/`: Server Actions (`booking.ts`, `admin-booking.ts`, `lead.ts`, `auth.ts`,
  `profile.ts`).
- `lib/`: pure rules with tests (`booking-status.ts`, `booking-input.ts`, `lead-input.ts`,
  `installment-calculator.ts`), plus server helpers (`require-admin.ts`, `audit.ts`,
  `admin-bookings.ts`, `admin-leads.ts`).
- Referenced but **not in this repo**: `WBS1.2_Soalan_Skema_DB.docx` (open schema questions,
  e.g. Q13: can a booking hold several peserta?) and the PRD `prd_korban_pij.md` cited by the
  specs. Ask Azhar for them.

## Conventions and patterns (follow these)

- **Every export of a `"use server"` file is a public HTTP endpoint**, callable without the UI.
  Keep helpers unexported, and re-check auth and validate the payload inside every action.
- Actions return `{ ok: true, ... } | { ok: false, error: { code, message } }` with a Bahasa
  Malaysia `message` shown to the user. Do not throw to the client.
- Validate input with a **pure** module in `lib/*-input.ts` shared by the form and the action.
  Pure lib files are imported by `node --test` with a `.ts` extension, so they must not use the
  `@/` alias or import Prisma.
- Admin: `proxy.ts` only redirects. The real check is `requireAdmin()`, which re-reads the role
  from the DB. Call it at the top of every admin page and action.
- Status and capacity changes use **compare-and-set** (`updateMany` with the expected current
  value, then check `count`) inside a transaction, never read-then-write.
- Admin data changes write an audit row with `writeAudit(tx, ...)` in the same transaction.
- Use `next/link` for internal links, not raw `<a href="/...">`.
- Tailwind v4 arbitrary variant syntax is `supports-[backdrop-filter]:`.
- Quote style is mixed: `lib/` and `app/actions/` use double quotes, components use single.
  Match the file you are editing; the repo is not fully Prettier-formatted.

## Known open issues (from a review on 2026-12-06)

- Registration accepts any IC, phone and postcode format (no validation).
- Most form labels are not linked to inputs (`htmlFor`/`id`). The lead form is fixed.
- No login rate limiting, no security headers, no `not-found`/`error`/`loading` pages.
- Grade photos are placeholders pending real ones from PIJV.
- **Local dev uses the production Neon `main` database** (Azhar's decision, 2026-12-10: no Neon
  branches, no separate dev DB). Anything done on localhost, test bookings included, writes live
  data. Migration `20261209000000_katalog_stok_seekor` and the seed were applied to it on 2026-12-10.
- The meaning of "Bahagian Telah Ditempah" is an assumption pending client confirmation.
- Booking numbers use the calendar year (`KB2026-...`) rather than the program year. They are
  issued one at a time under a Postgres advisory lock (`lib/no-tempahan.ts`). Its database test
  only runs with `TEST_DATABASE_URL` set to a localhost database.

## Project tracking

Status and progress live in the Google Sheet **"PIJ_Korban_WebApp_Project_Plan"**
(`https://docs.google.com/spreadsheets/d/1Rmw6QiUyPlb55VP7od60UaFIe_lQXb7cecFvpDhNtWw/edit`),
the system of record. If you change what is done, remind Azhar to update the sheet too.

## Key decisions (don't relitigate without asking Azhar)

- **2026-09-03**: WhatsApp notifications (**B2**) and IFCA invoice integration (**B3**) are
  **deferred** until the web app works end to end.
- The **payment gateway (B1)** remains the active launch blocker: it must be chosen and
  integrated before go-live, and the payment stub removed.
- S-Curve/WBS weights have not been re-baselined for the B2/B3 deferral; that is Azhar's call.
- **2026-12-06**: `main` is the only long-lived branch (old `dev` and `port-ai-studio-ui` were
  merged and deleted). Work on short-lived branches with pull requests into `main`.
- **2026-12-06**: the old rampai-server / Coolify deployment at `mudahkorban.rampai.my` is
  retired. The next deployment starts fresh; the `Dockerfile` builds a standalone image and
  needs `prisma migrate deploy` run against the target DB.
