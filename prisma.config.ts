import { defineConfig } from "@prisma/config";

// Netlify provides NETLIFY_DATABASE_URL for Neon integration
// Use unpooled connection for migrations (better for direct connections)
// Fall back to regular DATABASE_URL for other setups
const url = 
  (process.env.NETLIFY_DATABASE_URL_UNPOOLED || 
   process.env.NETLIFY_DATABASE_URL || 
   process.env.DATABASE_URL) ?? 
  "postgresql://user:password@localhost:5432/database";

export default defineConfig({
  schema: "./prisma/schema.prisma",
  datasource: {
    url,
  },
});
