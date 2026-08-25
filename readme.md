# Mudah Korban Web App

Booking and management platform for **PIJ Manufacturing's Korban Program**. Supports Korban Barakah and Korban Prihatin packages, online booking, IFCA invoice integration, online payment, a customer portal, e-Sijil (digital certificate), and an admin backend.

## Tech Stack

- Framework: Next.js 15 (App Router, TypeScript)
- Styling: Tailwind CSS
- Database: PostgreSQL via Prisma ORM
- Auth: Auth.js (email OTP)
- PDF generation: react-pdf / pdf-lib
- Hosting: rampai-server (Docker / Coolify)
- Structure: single app, `/admin` route group

## Project Status

Phase 1 (Must Have) is in solo development by Azhar. Target: 8 weeks from 25 Aug 2026. Full WBS, S-Curve, and task tracking live in the project plan Google Sheet (PIJ_Korban_WebApp_Project_Plan).

## Branching & Commit Convention

- `main` — production-ready code only
- `dev` — active development branch
- Feature branches optional per work package, e.g. `feature/booking-barakah`

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(scope): description
fix(scope): description
chore(scope): description
docs(scope): description
refactor(scope): description
```
## Getting Started

Setup instructions will be added once the project is scaffolded (Next.js init, Prisma schema, env config).

## License

Private / internal project — not for public distribution.
