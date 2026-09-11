# syntax=docker/dockerfile:1

# ---- Base: pinned to Node 24 (matches .nvmrc / package.json engines) ----
FROM node:24-alpine AS base
RUN corepack enable

# ---- Deps: install dependencies only (cached separately from source code) ----
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---- Builder: build the Next.js app ----
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Prisma 7's config loader needs DATABASE_URL_UNPOOLED to resolve just to parse
# prisma.config.ts — even for `generate`, which never actually connects to a DB.
# A placeholder is enough; the real value is supplied at runtime.
RUN DATABASE_URL_UNPOOLED="postgresql://user:password@localhost:5432/placeholder" pnpm prisma generate
RUN pnpm build

# ---- Runner: minimal production image ----
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Next.js "standalone" output: a self-contained server bundle with only the
# node_modules it actually needs, so the final image stays small.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
