# Netlify Deployment Guide

This guide will walk you through deploying your Next.js application to Netlify with Neon PostgreSQL.

## Prerequisites

- A Netlify account ([sign up here](https://app.netlify.com))
- Your code pushed to GitHub, GitLab, or Bitbucket
- Node.js and npm installed locally

## Step 1: Install Dependencies

Run this command to install all dependencies:

```bash
npm install
```

## Step 2: Set Up Local Environment

Create a `.env.local` file in your project root for local development:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

**Generate a secure NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

## Step 3: Connect Your Site to Netlify

1. **Push your code to Git:**
   ```bash
   git add .
   git commit -m "Prepare for Netlify deployment"
   git push origin main
   ```

2. **Connect to Netlify:**
   - Go to [app.netlify.com](https://app.netlify.com)
   - Click **Add new site** → **Import an existing project**
   - Connect your Git provider (GitHub/GitLab/Bitbucket)
   - Select your repository
   - Netlify will auto-detect Next.js settings

## Step 4: Set Up Neon Database

1. **In your Netlify site dashboard:**
   - Click on **"Add-ons"** in the left sidebar
   - Click **"Browse add-ons"**
   - Search for **"Neon Postgres"**
   - Click **"Install"** and follow the prompts

2. **Verify environment variables:**
   - Go to **Site settings** → **Environment variables**
   - You should see `NETLIFY_DATABASE_URL` automatically set
   - No manual configuration needed!

**📖 For detailed Neon setup instructions, see [NEON_SETUP.md](./NEON_SETUP.md)**

## Step 5: Configure Environment Variables

In Netlify dashboard → **Site settings** → **Environment variables**, add:

- `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
- `NEXTAUTH_URL` - Your Netlify site URL (e.g., `https://your-site.netlify.app`)

**Note:** `NETLIFY_DATABASE_URL` is automatically set by the Neon add-on - you don't need to add it manually.

## Step 6: Run Database Migrations

Update your `netlify.toml` to run migrations during build:

```toml
[build]
  command = "npm run db:migrate:deploy && npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NODE_VERSION = "20"
```

Or run migrations manually via Netlify CLI:

```bash
# Install Netlify CLI (if not already installed)
npm install -g netlify-cli

# Login
netlify login

# Link your site (if not already linked)
netlify link

# Get the unpooled connection string for migrations
netlify env:get NETLIFY_DATABASE_URL_UNPOOLED

# Export and run migrations
export DATABASE_URL="<paste-the-url-from-above>"
npm run db:migrate:deploy
```

## Step 7: Deploy

1. **If using Git integration:**
   - Push to your main branch
   - Netlify will automatically build and deploy
   - Check the deploy logs for any issues

2. **If using Netlify CLI:**
   ```bash
   netlify deploy --prod
   ```

## Step 8: Verify Deployment

1. Visit your Netlify site URL
2. Test authentication (login/register)
3. Verify database operations (create, read, update data)
4. Check Netlify function logs for any errors

## Troubleshooting

### Build Fails

- **Check environment variables:**
  - Go to Netlify dashboard → Site settings → Environment variables
  - Verify `NETLIFY_DATABASE_URL` is present (should be automatic)
  - Verify `NEXTAUTH_SECRET` and `NEXTAUTH_URL` are set

- **Check build logs:**
  - Go to Netlify dashboard → Deploys → Click on failed deploy
  - Look for error messages in the build logs

### Database Connection Issues

- **Verify Neon add-on is active:**
  - Go to Netlify dashboard → Add-ons
  - Check that Neon Postgres is installed and active

- **Check Prisma schema:**
  ```bash
  npm run db:prod  # Ensure schema is set to PostgreSQL
  npm run db:generate  # Regenerate Prisma client
  ```

### Migration Errors

- **Use unpooled connection for migrations:**
  - The build command automatically uses `NETLIFY_DATABASE_URL_UNPOOLED`
  - If running manually, make sure to use the unpooled connection string

- **Check Prisma schema is PostgreSQL:**
  ```bash
  npm run db:prod
  ```

### NextAuth Issues

- **Verify `NEXTAUTH_URL`:**
  - Must match your production URL exactly (e.g., `https://your-site.netlify.app`)
  - No trailing slash

- **Verify `NEXTAUTH_SECRET`:**
  - Must be set and secure (use `openssl rand -base64 32`)

### Prisma Client Not Found

- **Regenerate Prisma client:**
  ```bash
  npm run db:generate
  ```

- **Check build logs:**
  - Ensure `postinstall` script runs: `prisma generate`
  - Should happen automatically during `npm install`

## Local Development

For local development, the project automatically uses SQLite:

```bash
npm run dev  # Automatically uses SQLite
```

See [DEVELOPMENT.md](./DEVELOPMENT.md) for more details on local vs production development.

## Additional Resources

- [Neon Setup Guide](./NEON_SETUP.md) - Detailed Neon database setup
- [Development Guide](./DEVELOPMENT.md) - Local development workflow
- [Netlify Next.js Documentation](https://docs.netlify.com/integrations/frameworks/nextjs/)
- [Prisma Migration Guide](https://www.prisma.io/docs/guides/migrate)
