# Development Guide - Local vs Production

This project supports separate database configurations for local development (SQLite) and production (PostgreSQL).

## Quick Start

### Local Development (SQLite)

1. **Set up environment variables:**
   ```bash
   cp .env.local.example .env.local
   ```
   Edit `.env.local` and set your `NEXTAUTH_SECRET`:
   ```bash
   openssl rand -base64 32
   ```

2. **Switch to SQLite and start development:**
   ```bash
   npm run dev
   ```
   This automatically switches to SQLite and starts the dev server.

3. **Run migrations (if needed):**
   ```bash
   npm run db:push
   # or
   npm run db:migrate
   ```

### Production Build (PostgreSQL)

1. **Set up environment variables:**
   - In Netlify: Set `DATABASE_URL` to your PostgreSQL connection string
   - Set `NEXTAUTH_SECRET` and `NEXTAUTH_URL`

2. **Build for production:**
   ```bash
   npm run build
   ```
   This automatically switches to PostgreSQL before building.

## Available Scripts

### Development
- `npm run dev` - Start dev server with SQLite (local)
- `npm run dev:local` - Same as `dev` (explicit local)
- `npm run dev:prod` - Start dev server with PostgreSQL (for testing production locally)

### Database Management
- `npm run db:local` - Switch Prisma schema to SQLite
- `npm run db:prod` - Switch Prisma schema to PostgreSQL
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Create and run migrations (development)
- `npm run db:migrate:deploy` - Deploy migrations (production)
- `npm run db:push` - Push schema changes without migrations
- `npm run db:studio` - Open Prisma Studio

### Build
- `npm run build` - Build for production (uses PostgreSQL)
- `npm run build:local` - Build with SQLite (for testing)

## How It Works

The project uses a script (`scripts/switch-db.js`) that:
1. Detects which database provider you want (SQLite or PostgreSQL)
2. Updates `prisma/schema.prisma` to use the correct provider
3. Regenerates the Prisma client

The Prisma client code (`src/lib/prisma.ts`) automatically detects the database type from `DATABASE_URL`:

- If `DATABASE_URL` starts with `postgresql://` or `postgres://` → Uses PostgreSQL
- If `DATABASE_URL` starts with `file:` → Uses SQLite adapter

## Database Query Options

This project supports two ways to query the database:

### Prisma (Recommended)
- **Location:** `src/lib/prisma.ts`
- **Use for:** Most queries - type-safe, easy to maintain
- **Works with:** Both SQLite (local) and PostgreSQL (production)

```typescript
import { prisma } from '@/lib/prisma';

const user = await prisma.user.findUnique({
  where: { email: 'user@example.com' },
});
```

### Neon Client (Raw SQL)
- **Location:** `src/lib/neon.ts`
- **Use for:** Complex queries, performance-critical operations
- **Works with:** PostgreSQL only (not available with SQLite locally)

```typescript
import { getNeonSql } from '@/lib/neon';

const sql = getNeonSql();
if (sql) {
  const [user] = await sql`SELECT * FROM "User" WHERE email = ${email}`;
}
```

See `src/lib/neon-example.ts` for more examples.
- If `DATABASE_URL` starts with `postgresql://` or `postgres://` → Uses PostgreSQL
- If `DATABASE_URL` starts with `file:` → Uses SQLite adapter

## Environment Files

- `.env.local` - Local development (SQLite) - **Not committed to git**
- `.env.production` - Production variables (set in Netlify dashboard)
- `.env.local.example` - Example local environment file

## Workflow Examples

### Daily Local Development
```bash
# 1. Start development (automatically uses SQLite)
npm run dev

# 2. Make schema changes in prisma/schema.prisma
# 3. Push changes to SQLite
npm run db:push
```

### Testing Production Locally
```bash
# 1. Set up PostgreSQL locally (Docker example)
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres

# 2. Update .env.local with PostgreSQL URL
DATABASE_URL="postgresql://postgres:password@localhost:5432/geet_repository"

# 3. Switch to PostgreSQL and start dev
npm run dev:prod

# 4. Run migrations
npm run db:migrate
```

### Before Deploying to Netlify
```bash
# 1. Ensure schema is set to PostgreSQL (build script does this automatically)
npm run db:prod

# 2. Test production build locally
npm run build

# 3. Commit and push
git add .
git commit -m "Ready for deployment"
git push
```

## Important Notes

1. **Always commit with PostgreSQL schema** - The `prisma/schema.prisma` file should be set to PostgreSQL when committing, as that's what production uses.

2. **Local development is flexible** - You can use either SQLite or PostgreSQL locally. SQLite is simpler for quick development, PostgreSQL is better for testing production-like scenarios.

3. **Migrations** - SQLite and PostgreSQL migrations are separate. If you make schema changes:
   - For SQLite: Use `npm run db:push` (simpler, no migration files)
   - For PostgreSQL: Use `npm run db:migrate` (creates migration files)

4. **Netlify Build** - The build process automatically switches to PostgreSQL, so you don't need to worry about it during deployment.

## Troubleshooting

### "Schema is already set to X"
This is normal - the script detects the current provider and skips switching if already correct.

### "Cannot find module" errors
Run `npm run db:generate` after switching database providers.

### Migration conflicts
If you have migration conflicts between SQLite and PostgreSQL:
- For local dev: Use `db:push` instead of migrations
- For production: Always use proper migrations with `db:migrate:deploy`

### Forgetting to switch before commit
The build script (`npm run build`) automatically switches to PostgreSQL, so production builds will always use the correct provider.

