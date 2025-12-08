# Netlify Deployment Guide

This guide will help you deploy your Next.js application to Netlify.

## ⚠️ Important: Database Migration Required

Your application currently uses SQLite, which **won't work on Netlify's serverless platform**. You need to migrate to PostgreSQL.

## Step 1: Set Up PostgreSQL Database

You have several options for PostgreSQL hosting:

### Option A: Netlify Postgres (Recommended for Netlify)
1. Go to your Netlify dashboard
2. Navigate to your site → **Add-ons** → **Postgres**
3. Create a new Postgres database
4. Copy the connection string (it will be automatically added as `DATABASE_URL`)

### Option B: Supabase (Free tier available)
1. Sign up at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to **Settings** → **Database**
4. Copy the connection string (under "Connection string" → "URI")

### Option C: Other PostgreSQL Providers
- **Neon** (neon.tech) - Serverless PostgreSQL
- **Railway** (railway.app) - Easy PostgreSQL setup
- **Render** (render.com) - Free tier available
- **AWS RDS** - For enterprise use

## Step 2: Install Dependencies

Run this command to install dependencies:

```bash
npm install
```

**Note:** This project supports both SQLite (local) and PostgreSQL (production). The build process automatically switches to PostgreSQL for Netlify deployments. See `DEVELOPMENT.md` for details on local vs production development.

## Step 3: Update Your Local Environment

For **local development**, create a `.env.local` file with SQLite:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

For **testing production locally**, use PostgreSQL:

```env
DATABASE_URL="postgresql://user:password@host:port/database?schema=public"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

**Generate a secure NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

**Note:** The project automatically uses SQLite for local development (`npm run dev`) and PostgreSQL for production builds. See `DEVELOPMENT.md` for more details.

## Step 4: Run Database Migrations

After setting up your PostgreSQL database, run the migrations:

```bash
# Switch to PostgreSQL (if not already)
npm run db:prod

# Generate Prisma client
npm run db:generate

# Push the schema to your database (for development)
npm run db:push

# OR create a migration (for production)
npm run db:migrate
```

**Important:** If you have existing data in SQLite, you'll need to migrate it:
1. Export data from SQLite
2. Import into PostgreSQL
3. Or use a migration tool like `prisma migrate`

## Step 5: Deploy to Netlify

### Method 1: Connect via Git (Recommended)

1. **Push your code to GitHub/GitLab/Bitbucket**
   ```bash
   git add .
   git commit -m "Prepare for Netlify deployment"
   git push origin main
   ```

2. **Connect to Netlify:**
   - Go to [app.netlify.com](https://app.netlify.com)
   - Click **Add new site** → **Import an existing project**
   - Connect your Git provider
   - Select your repository
   - Netlify will auto-detect Next.js settings

3. **Configure Environment Variables:**
   - In Netlify dashboard, go to **Site settings** → **Environment variables**
   - Add the following:
     - `DATABASE_URL` - Your PostgreSQL connection string
     - `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
     - `NEXTAUTH_URL` - Your Netlify site URL (e.g., `https://your-site.netlify.app`)

4. **Deploy:**
   - Netlify will automatically build and deploy
   - Check the deploy logs for any issues

### Method 2: Deploy via Netlify CLI

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login:**
   ```bash
   netlify login
   ```

3. **Initialize:**
   ```bash
   netlify init
   ```

4. **Set environment variables:**
   ```bash
   netlify env:set DATABASE_URL "your-postgres-connection-string"
   netlify env:set NEXTAUTH_SECRET "your-secret"
   netlify env:set NEXTAUTH_URL "https://your-site.netlify.app"
   ```

5. **Deploy:**
   ```bash
   netlify deploy --prod
   ```

## Step 6: Run Production Migrations

After deployment, you need to run migrations on your production database:

```bash
# Set production DATABASE_URL
export DATABASE_URL="your-production-postgres-url"

# Run migrations
npx prisma migrate deploy
```

Or use Netlify's build command to run migrations automatically by updating `netlify.toml`:

```toml
[build]
  command = "npx prisma migrate deploy && npm run build"
```

## Step 7: Verify Deployment

1. Visit your Netlify site URL
2. Test authentication
3. Verify database operations
4. Check Netlify function logs for any errors

## Troubleshooting

### Build Fails
- Check that all environment variables are set
- Verify `DATABASE_URL` is correct
- Check build logs in Netlify dashboard

### Database Connection Issues
- Verify `DATABASE_URL` format: `postgresql://user:password@host:port/db`
- Check if your database allows connections from Netlify IPs
- Some providers require IP whitelisting

### NextAuth Issues
- Ensure `NEXTAUTH_URL` matches your production URL exactly
- Verify `NEXTAUTH_SECRET` is set and secure
- Check callback URLs in your auth provider settings (if using OAuth)

### Prisma Client Not Found
- Ensure `postinstall` script runs: `prisma generate`
- Check that `@prisma/client` is in dependencies (not devDependencies)

## Local Development with PostgreSQL

If you want to use PostgreSQL locally too:

1. Install PostgreSQL locally or use Docker:
   ```bash
   docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres
   ```

2. Update `.env.local`:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/geet_repository"
   ```

3. Run migrations:
   ```bash
   npx prisma migrate dev
   ```

## Local vs Production Development

This project now supports **automatic switching** between SQLite (local) and PostgreSQL (production):

- **Local Development:** Use `npm run dev` - automatically uses SQLite
- **Production Build:** Use `npm run build` - automatically uses PostgreSQL
- **Manual Switching:** Use `npm run db:local` or `npm run db:prod`

See `DEVELOPMENT.md` for complete documentation on the local/production workflow.

## Additional Resources

- [Netlify Next.js Documentation](https://docs.netlify.com/integrations/frameworks/nextjs/)
- [Prisma PostgreSQL Setup](https://www.prisma.io/docs/concepts/database-connectors/postgresql)
- [NextAuth.js Deployment](https://next-auth.js.org/deployment)

