@AGENTS.md

# Mudah Korban — Project Context for Claude Code

> Written 2026-09-04 by Claude in a Cowork (claude.ai) session, handing off to Claude Code CLI.
> This file exists so a fresh Claude Code session has the same project context that Cowork
> session built up over several days — read it before making changes. It is a snapshot, not a
> live source of truth: verify anything load-bearing (current file contents, actual sheet
> status, whether a "Not Started" item has since been started) against the real code, the
> Google Sheet, or Azhar directly, rather than trusting this file blindly as it ages.

## What this is

"Mudah Korban" is a Korban/Qurban Program booking web app being built for **PIJ Manufacturing
(PIJM)** — two programs: **Korban Barakah** (grade/package-based booking with instalment
payment) and **Korban Prihatin** (flat-rate salary-deducted enrolment for PIJM staff). Azhar is
building it solo.

## Stack

- Next.js **16.3.3** App Router, React 19.2.8, TypeScript 5
- Tailwind CSS **v4** — CSS-first theming via `@theme inline` in `app/globals.css`, no
  `tailwind.config.js`. Watch for the v4 pitfall of giving a raw `:root` variable and its
  `@theme inline` remap the *same* name — that creates a circular `var()` self-reference that
  silently breaks the color with no build error.
- Prisma **7.10.0** against PostgreSQL (Neon) — see `prisma/schema.prisma` and
  `prisma.config.ts`. `.env` (gitignored) needs `DATABASE_URL` / `DATABASE_URL_UNPOOLED`; see
  `.env.example` for the shape.
- Auth: Auth.js (email OTP) — not yet implemented in code as of this writing, per the WBS status
  below.
- `tsconfig.json` path alias `@/*` → project root, so `components/` at root (alongside `app/`)
  is imported as `@/components/...`.
- `package.json` `engines` requires **Node >=24**. (Note: earlier build/verification attempts
  from the Cowork session's device bridge hit a Linux VM stuck on Node 22 with broken
  `node_modules` symlinks — an environment issue on that bridge, not a code defect. Running
  locally via Claude Code should not have this problem.)

## Where things live

- `docs/API_CONTRACT.md` — the internal frontend⇄backend contract, covering every user-facing
  and admin action in the Phase 1 task list. **Read this before building any Server Action or
  Route Handler** — it documents the intended shape, including placeholder shapes for the
  blocked/deferred external integrations (see "Key decisions" below). Search it for "DEFERRED"
  and "BLOCKED" to find what's out of scope for now vs. actively blocking launch.
- `WBS1.2_Soalan_Skema_DB.docx` — referenced from API_CONTRACT.md as a list of open schema
  questions pending Azhar's client's confirmation (e.g. Q13, whether a booking can hold multiple
  `peserta`). I have not read this file's full contents myself — I'm flagging it exists and is
  referenced, not vouching for what's in it.
- `prisma/schema.prisma` — full field-level detail behind every model named in the API contract
  (`Booking`, `PesertaKorban`, `Pakej`, `PeruntukanBahagian`, `Ternakan`, `Payment`,
  `PenyertaanPrihatin`, `PrihatinPayment`, `Invois`, `ESijil`, `User`, and the `StatusTempahan`
  enum: `DITERIMA → BAYARAN_DITERIMA → PENYEDIAAN_TERNAKAN → HARI_KORBAN → SELESAI`, or
  `DIBATALKAN`).
- `components/site-header.tsx`, `components/site-footer.tsx` — shared layout, wired into
  `app/layout.tsx`.
- `app/page.tsx`, `app/tentang-kami/`, `app/cara-korban/`, `app/soalan-lazim/`,
  `app/hubungi-kami/` — the five built content pages (see WBS 2.x below). All copy in these
  pages is **placeholder Bahasa Malaysia content** pending a real handoff from PIJ Marketing —
  don't treat the wording as final/approved.

## Project tracking

The project plan, task list, and progress ("S-Curve") are tracked in a Google Sheet, not in this
repo: **"PIJ_Korban_WebApp_Project_Plan"**
(`https://docs.google.com/spreadsheets/d/1Rmw6QiUyPlb55VP7od60UaFIe_lQXb7cecFvpDhNtWw/edit`),
with tabs: Overview & Assumptions, WBS Summary, S-Curve, Detailed Task List, WBS 1.1 Checklist.
Claude Code can't reach this directly (no Sheets access from the CLI) — if Azhar asks you to
update task status/progress, tell him it needs updating in the sheet too, since that's the
system of record for status, not this file.

## WBS status snapshot (as of 2026-09-04, may already be stale)

| # | Work Package | Weight | Status |
|---|---|---|---|
| 1 | Project Setup & Architecture | 5% | In Progress |
| 2 | Content Pages (Frontend, 8 pages) | 8% | In Progress — 2.1–2.6 Done, 2.7 (BM content) Blocked on PIJ Marketing handoff, not a technical blocker |
| 3 | Booking Flow — Korban Barakah | 10% | Not Started |
| 4 | Booking Flow — Korban Prihatin | 5% | Not Started |
| 5 | IFCA Invoice Integration | 10% | **DEFERRED** to a later phase (see decisions below) |
| 6 | Payment Gateway Integration | 12% | Not Started — **active blocker (B1)**, gateway not yet chosen |
| 7 | Confirmation & Notifications | 5% | Not Started — email in scope, WhatsApp portion DEFERRED |
| 8 | Customer Portal (Tempahan Saya) | 10% | Not Started |
| 9 | E-Sijil Korban (Auto-Certificate) | 4% | Not Started — email in scope, WhatsApp portion DEFERRED |
| 10 | Security & Compliance (SSL/PDPA/Backup) | 4% | Not Started |
| 11 | Analytics (GA4/FB Pixel) | 2% | Not Started |
| 12 | Admin Portal | 15% | Not Started — admin/staff role not yet modeled in Prisma schema |
| 13 | Testing & UAT | 6% | Not Started |
| 14 | Deployment & Go-Live | 4% | Not Started |

**In plain terms: only the static marketing/content shell exists in code today.** There is no
booking flow, no payment integration, no auth, and no admin portal built yet — don't assume
otherwise just because the site "looks" functional when you run it.

## Key decisions (don't relitigate these without asking Azhar)

- **2026-09-03**: Azhar decided WhatsApp notifications (**B2**) and the IFCA invoice integration
  (**B3**) are **deferred to a later phase** — on hold until the web app is fully working
  end-to-end, not merely blocked pending external access/credentials. They may be integrated
  later, not necessarily right after Phase 1 launch.
- The **payment gateway (B1)** is unaffected by that decision and remains an **active blocker**
  for launch — it still needs to be chosen and integrated before go-live.
- The S-Curve/WBS weights above have **not been re-baselined** for the B2/B3 deferral (i.e. IFCA's
  10% weight hasn't been redistributed). Whether to do that is explicitly Azhar's call, not
  something to change unilaterally — there's a note to this effect on the S-Curve tab itself.

## Known gotchas hit so far

- Tailwind v4 arbitrary variant syntax is `supports-[backdrop-filter]:`, not
  `supports-backdrop-blur:` (the latter looks plausible but isn't a real Tailwind class).
- Use `next/link`'s `Link` for all internal navigation, not raw `<a href="/...">` — this was
  missed and had to be fixed in two of the content pages already.
- `next/font/google` needs real internet access to fetch fonts at dev/build time; in a sandboxed
  or offline environment it falls back to a system font silently (cosmetic only, not a bug in
  the code).
- None of the current content pages touch Prisma/the database, so you don't need a real
  `DATABASE_URL` to run `pnpm dev` and view them — only once DB-backed features (booking, auth,
  admin) are built will a real `.env` matter for local dev.

## Suggested next steps

Per Azhar's own WBS priority order, the next unstarted work is either **Booking Flow — Korban
Barakah (WBS 3.1–3.5)** or **Payment Gateway shortlist/selection (WBS 6.1)** — the latter unblocks
B1, which is the one active blocker for launch. Confirm with Azhar which he wants to tackle next
rather than assuming; he's been choosing this interactively.
