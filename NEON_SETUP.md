# Neon Database Setup Guide

This guide will walk you through setting up a Neon PostgreSQL database for your Netlify deployment.

## Option 1: Netlify Neon Integration (Recommended)

This is the easiest method - Netlify manages everything for you.

### Step 1: Add Neon to Your Netlify Site

1. **Go to your Netlify Dashboard**
   - Visit [app.netlify.com](https://app.netlify.com)
   - Sign in to your account

2. **Select Your Site**
   - Click on your site from the dashboard
   - If you haven't created a site yet, you'll need to do that first

3. **Navigate to Add-ons**
   - In your site dashboard, click on **"Add-ons"** in the left sidebar
   - Or go to **Site settings** → **Add-ons**

4. **Search for Neon**
   - Click **"Browse add-ons"** or **"Find more add-ons"**
   - Search for "Neon" or "Neon Postgres"
   - You should see **"Neon Postgres"** in the results

5. **Install Neon**
   - Click on **"Neon Postgres"**
   - Review the pricing (there's a free tier available)
   - Click **"Install"** or **"Add to site"**

6. **Configure Neon** (if prompted)
   - Choose your region (closest to your users)
   - Select a plan (start with free tier if available)
   - Click **"Confirm"** or **"Install"**

### Step 2: Verify Environment Variables

After installation, Netlify automatically sets up these environment variables:

- `NETLIFY_DATABASE_URL` - Pooled connection (for runtime queries)
- `NETLIFY_DATABASE_URL_UNPOOLED` - Direct connection (for migrations)

**To verify:**

1. Go to **Site settings** → **Environment variables**
2. You should see `NETLIFY_DATABASE_URL` listed
3. The values are automatically managed by Netlify

**Note:** You don't need to manually copy or set these - they're automatically available to your application!

### Step 3: Run Database Migrations

After Neon is set up, you need to create your database schema:

**Option A: Run migrations during build (Recommended)**

Your `netlify.toml` is already configured, but you can add migrations:

```toml
[build]
  command = "npm run db:migrate:deploy && npm run build"
```

**Option B: Run migrations manually via Netlify CLI**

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

4. **Run migrations**:
   ```bash
   netlify env:get NETLIFY_DATABASE_URL_UNPOOLED
   # Copy the output, then:
   export DATABASE_URL="<paste-the-url-here>"
   npx prisma migrate deploy
   ```

**Option C: Run migrations in Netlify Functions**

You can create a one-time migration function, but the build-time approach is simpler.

### Step 4: Verify Connection

1. **Deploy your site** (or trigger a new deployment)
2. **Check build logs** for any database connection errors
3. **Test your application** - try logging in or creating data

## Option 2: Standalone Neon Account

If you prefer to manage Neon separately (not through Netlify):

### Step 1: Create Neon Account

1. Go to [neon.tech](https://neon.tech)
2. Sign up for a free account
3. Create a new project
4. Choose a region close to your Netlify deployment

### Step 2: Get Connection String

1. In your Neon dashboard, go to your project
2. Click on **"Connection Details"** or **"Connection String"**
3. Copy the connection string (it looks like: `postgresql://user:password@host/database`)

### Step 3: Add to Netlify

1. Go to your Netlify site dashboard
2. Navigate to **Site settings** → **Environment variables**
3. Click **"Add variable"**
4. Add:
   - **Key:** `DATABASE_URL`
   - **Value:** Paste your Neon connection string
5. Click **"Save"**

### Step 4: Run Migrations

Same as Option 1, Step 3 above.

## Troubleshooting

### "Cannot connect to database" error

1. **Check environment variables:**
   - Go to Netlify dashboard → Site settings → Environment variables
   - Verify `NETLIFY_DATABASE_URL` or `DATABASE_URL` is set

2. **Check connection string format:**
   - Should start with `postgresql://` or `postgres://`
   - Should include username, password, host, and database name

3. **Check Neon dashboard:**
   - Verify your database is running
   - Check if there are any connection limits or restrictions

### "Migration failed" error

1. **Use unpooled connection for migrations:**
   - For Netlify Neon: Use `NETLIFY_DATABASE_URL_UNPOOLED`
   - For standalone Neon: Use the direct connection string (not pooled)

2. **Check Prisma schema:**
   ```bash
   npm run db:prod  # Ensure schema is set to PostgreSQL
   ```

3. **Run migrations locally first:**
   ```bash
   # Set DATABASE_URL to your Neon connection string
   export DATABASE_URL="your-neon-connection-string"
   npm run db:migrate:deploy
   ```

### "Prisma client not found" error

1. **Regenerate Prisma client:**
   ```bash
   npm run db:generate
   ```

2. **Ensure schema is set to PostgreSQL:**
   ```bash
   npm run db:prod
   ```

### Environment variables not available

1. **For Netlify Neon:**
   - Verify Neon add-on is installed and active
   - Check Netlify dashboard → Add-ons → Neon Postgres
   - Try removing and re-adding the add-on

2. **For standalone Neon:**
   - Verify `DATABASE_URL` is set in Netlify environment variables
   - Make sure you're setting it for the correct environment (Production, Deploy Preview, etc.)

## Quick Start Checklist

- [ ] Neon add-on installed in Netlify (or standalone Neon account created)
- [ ] Environment variables verified in Netlify dashboard
- [ ] Prisma schema set to PostgreSQL (`npm run db:prod`)
- [ ] Migrations run successfully
- [ ] Application deployed and tested
- [ ] Database connection verified in production

## Next Steps

After setting up Neon:

1. **Run your first migration:**
   ```bash
   npm run db:migrate:deploy
   ```

2. **Seed your database** (if you have seed data):
   ```bash
   npx prisma db seed
   ```

3. **Monitor your database:**
   - Check Neon dashboard for connection stats
   - Monitor Netlify function logs for database queries

4. **Set up backups** (if using standalone Neon):
   - Neon provides automatic backups on paid plans
   - Consider setting up manual backups for critical data

## Additional Resources

- [Neon Documentation](https://neon.tech/docs)
- [Netlify Add-ons Documentation](https://docs.netlify.com/integrations/add-ons/)
- [Prisma Migration Guide](https://www.prisma.io/docs/guides/migrate)
- [Netlify Environment Variables](https://docs.netlify.com/environment-variables/overview/)

