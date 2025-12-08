import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

// Prevent multiple instances in development
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

/**
 * Reads the Prisma schema to determine the current provider
 */
function getSchemaProvider(): "sqlite" | "postgresql" {
  try {
    const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
    const schemaContent = fs.readFileSync(schemaPath, "utf-8");
    const match = schemaContent.match(/provider\s*=\s*"(\w+)"/);
    const provider = match?.[1];
    
    if (provider === "postgresql" || provider === "postgres") {
      return "postgresql";
    }
    return "sqlite";
  } catch (error) {
    // Default to sqlite if we can't read the schema
    console.warn("Could not read Prisma schema, defaulting to sqlite");
    return "sqlite";
  }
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

  // Get the provider from the schema (this is what the Prisma client was generated for)
  const schemaProvider = getSchemaProvider();
  
  // Determine if the connection string is for PostgreSQL
  const isPostgresUrl = databaseUrl.startsWith("postgresql://") || databaseUrl.startsWith("postgres://");
  const isSqliteUrl = databaseUrl.startsWith("file:");

  // Warn if there's a mismatch between schema provider and connection string
  if (schemaProvider === "sqlite" && isPostgresUrl) {
    console.warn(
      "⚠️  Warning: Prisma schema is set to 'sqlite' but DATABASE_URL points to PostgreSQL. " +
      "Run 'npm run db:prod' to switch to PostgreSQL, or set DATABASE_URL to a SQLite file path."
    );
  } else if (schemaProvider === "postgresql" && isSqliteUrl) {
    console.warn(
      "⚠️  Warning: Prisma schema is set to 'postgresql' but DATABASE_URL points to SQLite. " +
      "Run 'npm run db:local' to switch to SQLite, or set DATABASE_URL to a PostgreSQL connection string."
    );
  }

  let prismaConfig: any = {
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  };

  // Only use adapters that match the schema provider
  // Adapters are optional in Prisma 7 for regular Node.js, but can be useful for connection pooling
  if (schemaProvider === "sqlite" && isSqliteUrl) {
    // Use adapter for SQLite only if schema is SQLite
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
      const adapter = new PrismaBetterSqlite3({
        url: databaseUrl,
      });
      prismaConfig.adapter = adapter;
    } catch (error) {
      // Adapter not available, continue without it
      console.warn("SQLite adapter not available, using default Prisma client");
    }
  } else if (schemaProvider === "postgresql" && isPostgresUrl) {
    // Use adapter for PostgreSQL only if schema is PostgreSQL
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { Pool } = require("pg");
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PrismaPg } = require("@prisma/adapter-pg");
      const pool = new Pool({ connectionString: databaseUrl });
      const adapter = new PrismaPg(pool);
      prismaConfig.adapter = adapter;
    } catch (error) {
      // Adapter not available, continue without it
      console.warn("PostgreSQL adapter not available, using default Prisma client");
    }
  }
  // If there's a mismatch, don't use any adapter - let Prisma handle it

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

