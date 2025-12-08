import { defineConfig } from "@prisma/config";

const url = process.env.DATABASE_URL ?? "postgresql://user:password@localhost:5432/database";

export default defineConfig({
  schema: "./prisma/schema.prisma",
  datasource: {
    url,
  },
});
