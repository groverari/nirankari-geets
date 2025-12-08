# Creating Initial PostgreSQL Migration

Since you're switching from SQLite to PostgreSQL, you need to create a fresh migration for PostgreSQL.

## Quick Steps

1. **Get your Neon connection string**:
   ```bash
   # Via Netlify CLI (recommended)
   netlify login
   netlify link
   netlify env:get NETLIFY_DATABASE_URL_UNPOOLED
   ```

2. **Create the migration**:
   ```bash
   # Set the connection string (paste from step 1)
   export DATABASE_URL="postgresql://user:password@host:port/database"
   
   # Ensure schema is PostgreSQL
   npm run db:prod
   
   # Create and apply the initial migration
   npx prisma migrate dev --name init
   ```

3. **Verify it worked**:
   ```bash
   # Check that migration was created
   ls prisma/migrations/
   
   # You should see a new migration directory with a timestamp
   ```

4. **Commit the migration**:
   ```bash
   git add prisma/migrations/
   git commit -m "Add initial PostgreSQL migration"
   git push
   ```

## What This Does

- Creates a new migration file in `prisma/migrations/` with PostgreSQL-compatible SQL
- Applies the migration to your Neon database (creates all tables)
- Updates `migration_lock.toml` to indicate PostgreSQL provider

## Alternative: Use db push (No Migration Files)

If you prefer to skip migration files for now:

```bash
export DATABASE_URL="<your-neon-connection-string>"
npm run db:prod
npx prisma db push
```

This creates the tables directly but doesn't create migration files. The automatic build migrations won't work with this approach, but your database will be set up.

## Troubleshooting

### "Migration failed" error
- Check that your connection string is correct
- Ensure you're using `NETLIFY_DATABASE_URL_UNPOOLED` (not pooled)
- Verify your IP is allowed (if Neon has IP restrictions)

### "Provider mismatch" error
- Run `npm run db:prod` first to ensure schema is set to PostgreSQL
- Check that `prisma/migrations/migration_lock.toml` says `provider = "postgresql"`

### "No migrations found" after creating
- Check that the migration directory was created: `ls prisma/migrations/`
- Ensure you committed the migration files to git

