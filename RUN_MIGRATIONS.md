# Running Database Migrations on Neon

Your Neon database needs to have the schema created. The old SQLite migrations have been removed, so you need to create fresh PostgreSQL migrations.

## Step 1: Create Initial PostgreSQL Migration

First, you need to create the initial migration. You have two options:

### Option A: Create Migration with Database Connection (Recommended)

1. **Get your Neon connection string**:
   ```bash
   # Via Netlify CLI
   netlify env:get NETLIFY_DATABASE_URL_UNPOOLED
   
   # Or get it from Neon dashboard
   ```

2. **Set the connection string and create migration**:
   ```bash
   export DATABASE_URL="<your-neon-connection-string>"
   npm run db:prod
   npx prisma migrate dev --name init
   ```

   This will:
   - Create a new migration file in `prisma/migrations/`
   - Apply it to your Neon database
   - Create all the tables

### Option B: Use db push (Simpler, but no migration history)

If you just want to create the tables without migration files:

```bash
export DATABASE_URL="<your-neon-connection-string>"
npm run db:prod
npx prisma db push
```

**Note:** This creates tables directly but doesn't create migration files. For production, Option A is recommended.

## Step 2: Deploy Migrations

After creating the initial migration, future deployments will use:

## Option 1: Automatic Migration via GitHub Actions (Recommended)

Migrations are now run automatically via GitHub Actions when you push changes to the `main` branch. This is more reliable than running migrations during the Netlify build.

### Setup (One-time)

1. **Add the GitHub Secret**:
   - Go to your GitHub repository
   - Navigate to: Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Name: `NETLIFY_DATABASE_URL_UNPOOLED`
   - Value: Get it from Netlify:
     ```bash
     netlify env:get NETLIFY_DATABASE_URL_UNPOOLED
     ```
   - Click "Add secret"

2. **The workflow will automatically run** when:
   - You push to the `main` branch
   - Migration files change (`prisma/migrations/**`)
   - The Prisma schema changes (`prisma/schema.prisma`)

### Manual Trigger

You can also trigger migrations manually:
- Go to your GitHub repository
- Navigate to: Actions → "Run Prisma Migrations"
- Click "Run workflow"

### What Happens

When migrations run:
1. The workflow checks out your code
2. Installs dependencies
3. Switches Prisma schema to PostgreSQL
4. Runs `prisma migrate deploy` against your Neon database
5. Reports success/failure

**Important:** `prisma migrate deploy` is **idempotent** - it only applies migrations that haven't been run yet. If all migrations are already applied, it will simply report "No pending migrations" and exit successfully. You don't need to worry about running migrations multiple times.

## Option 2: Run Migrations Manually via Netlify CLI

If you want to run migrations manually before deploying:

1. **Install Netlify CLI** (if not already installed):
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**:
   ```bash
   netlify login
   ```

3. **Link your site** (if not already linked):
   ```bash
   netlify link
   ```

4. **Get the unpooled connection string** (required for migrations):
   ```bash
   netlify env:get NETLIFY_DATABASE_URL_UNPOOLED
   ```

5. **Set the environment variable and run migrations**:
   ```bash
   # Copy the connection string from step 4, then:
   export DATABASE_URL="<paste-the-unpooled-url-here>"
   
   # Ensure schema is set to PostgreSQL
   npm run db:prod
   
   # Run migrations
   npm run db:migrate:deploy
   ```

**Important:** Use `NETLIFY_DATABASE_URL_UNPOOLED` (not the pooled one) for migrations. Migrations need direct database connections.

## Option 3: Run Migrations Locally (if you have the connection string)

If you have access to your Neon connection string:

1. **Set the environment variable**:
   ```bash
   export DATABASE_URL="postgresql://user:password@host:port/database"
   ```

2. **Ensure schema is PostgreSQL**:
   ```bash
   npm run db:prod
   ```

3. **Run migrations**:
   ```bash
   npm run db:migrate:deploy
   ```

## Verify Migrations Ran Successfully

After running migrations, you can verify the tables were created:

1. **Via Prisma Studio** (if you have the connection string):
   ```bash
   export DATABASE_URL="your-neon-connection-string"
   npm run db:studio
   ```

2. **Via Neon Dashboard**:
   - Go to your Neon dashboard
   - Navigate to your database
   - Check the "Tables" section
   - You should see: `User`, `Geet`, `GeetContent`, `Submission`

3. **Via Netlify**:
   - Deploy your application
   - Try to register a new user or create data
   - If it works, migrations were successful

## Troubleshooting

### "Migration failed" error

- **Check connection string**: Make sure you're using `NETLIFY_DATABASE_URL_UNPOOLED` for migrations
- **Check schema provider**: Ensure `npm run db:prod` was run (sets schema to PostgreSQL)
- **Check network**: Ensure your IP is allowed to connect to Neon (if IP restrictions are enabled)

### "No migrations found" error

- **Check migration files**: Ensure `prisma/migrations/` directory exists with migration files
- **Check Prisma schema**: Ensure `prisma/schema.prisma` has the correct provider (postgresql)

### "Table already exists" error

- This means migrations have already been run
- You can safely ignore this or reset the database if needed

## Current Migrations

Your project has these migrations:
- `20251208010646_init` - Initial schema (User, Geet, GeetContent, Submission)

These will be applied in order when migrations run (via GitHub Actions or manually).

## Important Notes

- **Migrations are no longer run during Netlify builds** - this prevents build failures due to network issues
- **Always use `NETLIFY_DATABASE_URL_UNPOOLED`** for migrations (not the pooled connection)
- **Migrations run automatically** via GitHub Actions when you push schema/migration changes
- **Netlify builds** now only generate the Prisma client and build the Next.js app (no database connection needed)

