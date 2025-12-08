/**
 * Example usage of Neon client for raw SQL queries
 * 
 * This file demonstrates how to use the Neon client alongside Prisma.
 * Delete this file or use it as a reference.
 */

import { getNeonSql, neon } from '@/lib/neon';
import { prisma } from '@/lib/prisma';

// Example 1: Safe usage with null check (recommended)
export async function getUserByEmailSafe(email: string) {
  const sql = getNeonSql();
  
  if (sql) {
    // Using Neon for raw SQL
    const [user] = await sql`SELECT * FROM "User" WHERE email = ${email}`;
    return user;
  } else {
    // Fallback to Prisma (works with SQLite locally)
    return await prisma.user.findUnique({
      where: { email },
    });
  }
}

// Example 2: Direct usage (throws if Neon unavailable)
export async function getUserByEmailDirect(email: string) {
  // This will throw if using SQLite locally
  const sql = neon();
  const [user] = await sql`SELECT * FROM "User" WHERE email = ${email}`;
  return user;
}

// Example 3: Complex query that's easier with raw SQL
export async function getGeetsWithComplexStats() {
  const sql = getNeonSql();
  
  if (!sql) {
    // Fallback to Prisma with multiple queries
    // This is less efficient but works everywhere
    const geets = await prisma.geet.findMany({
      include: {
        contents: true,
        submissions: true,
      },
    });
    // Calculate stats in JavaScript
    return geets.map(geet => ({
      ...geet,
      stats: {
        contentCount: geet.contents.length,
        submissionCount: geet.submissions.length,
      },
    }));
  }
  
  // Use raw SQL for complex aggregation
  const results = await sql`
    SELECT 
      g.*,
      COUNT(DISTINCT gc.id) as content_count,
      COUNT(DISTINCT s.id) as submission_count
    FROM "Geet" g
    LEFT JOIN "GeetContent" gc ON gc."geetId" = g.id
    LEFT JOIN "Submission" s ON s."geetId" = g.id
    GROUP BY g.id
  `;
  
  return results;
}

