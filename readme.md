# Mudah Korban Web App

Booking and management platform for the **PIJ Ventures Korban Program**. Supports Korban Barakah and Korban Prihatin packages, online booking, IFCA invoice integration, online payment, a customer portal, e-Sijil (digital certificate), and an admin backend.

## Tech Stack

- Framework: Next.js 16 (App Router, TypeScript), React 19
- Styling: Tailwind CSS v4 (CSS-first theme in `app/globals.css`, no `tailwind.config.js`)
- Database: PostgreSQL via Prisma 7 (`prisma/schema.prisma`, `prisma.config.ts`)
- Auth: Auth.js v5, email + password (Credentials provider, `auth.ts`)
- PDF generation (planned, not yet installed): react-pdf / pdf-lib
- Hosting: Vercel (region `sin1`, Singapore) with Neon Postgres (Singapore), see "Deploying" below. The previous rampai-server / Coolify deployment is retired; the `Dockerfile` is kept for self-hosting.
- Structure: single app, admin portal under `/admin`
- Node.js >= 24, pnpm

## Project Status

Phase 1 (Must Have) is in solo development by Azhar. Target: 8 weeks from 25 Aug 2026. Full WBS, S-Curve, and task tracking live in the project plan Google Sheet (PIJ_Korban_WebApp_Project_Plan).

What works today: content pages, registration/login, Korban Barakah booking flow, customer booking list and profile, "Daftar Minat" lead capture, and the admin booking ledger and lead list. Still placeholder: payment (a stub marks bookings paid; gateway not chosen), email (logged to console), the cattle catalogue, and the admin KPI and other tabs (sample data). See `docs/API_CONTRACT.md` for what is BLOCKED or DEFERRED.

## Getting Started

1. Install Node.js 24+ and pnpm, then install dependencies:
   ```
   pnpm install
   ```
2. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` and `DATABASE_URL_UNPOOLED`: a PostgreSQL database (the same URL for both is fine locally)
   - `AUTH_SECRET`: generate one with `npx auth secret`
3. Create the tables and seed the four Korban Barakah packages:
   ```
   pnpm exec prisma migrate deploy
   node prisma/seed.ts
   ```
4. Start the dev server and open http://localhost:3000:
   ```
   pnpm dev
   ```
5. To use the admin portal: register an account on the site, then run `pnpm admin:promote <email>` and sign in again.

Checks: `pnpm test` (unit tests in `lib/**/*.test.ts`), `pnpm lint`, `pnpm exec tsc --noEmit`.

When you change `prisma/schema.prisma`, create a migration with `pnpm exec prisma migrate dev --name <change>` and commit the generated folder under `prisma/migrations/`. Every deployment must run `prisma migrate deploy` before the new code serves traffic.

## Deploying (Vercel)

- Every push to `main` deploys to production; other branches get preview deployments.
- `vercel.json` pins functions to `sin1` (Singapore, next to the database) and runs
  `prisma generate`, then `prisma migrate deploy`, then `next build`, so migrations are applied on each deploy.
- The Neon integration provides `DATABASE_URL` (pooled, used by the app) and `DATABASE_URL_UNPOOLED` (direct, used by Prisma Migrate). `AUTH_SECRET` is set separately per environment.
- One-off scripts against production: `vercel env pull .env.production.local --environment=production --yes`, then in PowerShell
  `$env:DOTENV_CONFIG_PATH=".env.production.local"; node prisma/seed.ts` (or `pnpm admin:promote <email>`). Delete the file afterwards.
- At go-live, apply `prisma/sql/audit-log-lock.sql` once to the production database.

## Branching & Commit Convention

- `main` is the single source of truth and holds the latest development.
- Work on a short-lived branch per change (e.g. `feature/booking-prihatin`, `fix/login-header`), open a pull request into `main`, and delete the branch once merged.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(scope): description
fix(scope): description
chore(scope): description
docs(scope): description
refactor(scope): description
```

## License

Private / internal project — not for public distribution.
