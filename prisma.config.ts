// Prisma 7+ config file. As of this version, the database connection URL
// (and other Migrate-related settings) live here instead of in schema.prisma's
// datasource block. See https://pris.ly/d/config-datasource
//
// Neon requires a DIRECT (unpooled) connection for Migrate — the pooled
// connection (used by the app at runtime, see lib/prisma.ts once that's set up)
// can't run schema changes. See https://neon.com/docs/guides/prisma-migrations
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL_UNPOOLED"),
  },
});
