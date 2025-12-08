import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Netlify provides NETLIFY_DATABASE_URL for Neon integration
// Use pooled connection for runtime (better for serverless)
// Fall back to regular DATABASE_URL, then SQLite for local dev
const databaseUrl = 
  (process.env.NETLIFY_DATABASE_URL || 
   process.env.DATABASE_URL) ?? 
  "file:./dev.db";

// Use SQLite adapter only if DATABASE_URL is a file path
// PostgreSQL works directly with PrismaClient without an adapter
const isPostgres = databaseUrl.startsWith("postgresql://") || databaseUrl.startsWith("postgres://");

let prismaConfig: any = {
  log: ["warn", "error"],
};

// Only use adapter for SQLite
if (!isPostgres) {
const adapter = new PrismaBetterSqlite3({
  url: databaseUrl,
});
  prismaConfig.adapter = adapter;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(prismaConfig);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

