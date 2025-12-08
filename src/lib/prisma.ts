import { PrismaClient } from "@prisma/client";

// Prevent multiple instances in development
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

function getPrismaClient() {
  // Netlify provides NETLIFY_DATABASE_URL for Neon integration
  // Use pooled connection for runtime (better for serverless)
  // Fall back to regular DATABASE_URL, then SQLite for local dev
  const databaseUrl = 
    process.env.NETLIFY_DATABASE_URL || 
    process.env.DATABASE_URL;

  // If no database URL is provided, throw a clear error
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL or NETLIFY_DATABASE_URL must be set. " +
      "For local development, set DATABASE_URL='file:./dev.db' in .env.local"
    );
  }

  // Determine if we're using PostgreSQL
  const isPostgres = databaseUrl.startsWith("postgresql://") || databaseUrl.startsWith("postgres://");

  let prismaConfig: any = {
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  };

  // Use adapter for SQLite
  if (!isPostgres && databaseUrl.startsWith("file:")) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
    const adapter = new PrismaBetterSqlite3({
      url: databaseUrl,
    });
    prismaConfig.adapter = adapter;
  } 
  // Use adapter for PostgreSQL (required in Prisma 7.x for certain contexts)
  else if (isPostgres) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pool } = require("pg");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaPg } = require("@prisma/adapter-pg");
    const pool = new Pool({ connectionString: databaseUrl });
    const adapter = new PrismaPg(pool);
    prismaConfig.adapter = adapter;
  }

  return new PrismaClient(prismaConfig);
}

// Lazy initialization - only create client when accessed
function getPrisma() {
  if (global.__prisma) {
    return global.__prisma;
  }

  const prisma = getPrismaClient();

  if (process.env.NODE_ENV !== "production") {
    global.__prisma = prisma;
  }

  return prisma;
}

export const prisma = getPrisma();

