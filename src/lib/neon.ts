/**
 * Neon database client for direct SQL queries
 * 
 * Use this for:
 * - Complex raw SQL queries
 * - Performance-critical queries
 * - Queries that are difficult to express with Prisma
 * 
 * For most queries, prefer using Prisma (src/lib/prisma.ts) for type safety and easier maintenance.
 * 
 * @example
 * ```ts
 * import { getNeonSql } from '@/lib/neon';
 * 
 * const sql = getNeonSql();
 * if (sql) {
 *   const [user] = await sql`SELECT * FROM "User" WHERE email = ${email}`;
 * }
 * ```
 * 
 * @example
 * ```ts
 * import { neon } from '@/lib/neon';
 * 
 * // Throws if Neon is not available (e.g., SQLite)
 * const sql = neon();
 * const [user] = await sql`SELECT * FROM "User" WHERE email = ${email}`;
 * ```
 */

import { neon as neonClient } from '@netlify/neon';

// Automatically uses NETLIFY_DATABASE_URL when available
// Falls back to DATABASE_URL for other PostgreSQL setups
// Returns null if no PostgreSQL connection is available (e.g., local SQLite)
export function getNeonSql() {
  // Only use Neon client if we have a PostgreSQL connection
  const databaseUrl = 
    process.env.NETLIFY_DATABASE_URL || 
    process.env.DATABASE_URL;
  
  if (!databaseUrl || databaseUrl.startsWith('file:')) {
    // Return null for SQLite - use Prisma instead
    return null;
  }
  
  // Automatically uses NETLIFY_DATABASE_URL when available
  return neonClient();
}

// Convenience export that throws if Neon is not available
export function neon() {
  const sql = getNeonSql();
  if (!sql) {
    throw new Error(
      'Neon client is not available. ' +
      'This typically means you are using SQLite locally. ' +
      'Use Prisma (src/lib/prisma.ts) instead, or set up PostgreSQL.'
    );
  }
  return sql;
}

// Type-safe export
export type NeonSql = ReturnType<typeof neonClient>;

