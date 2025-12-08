#!/usr/bin/env node

/**
 * Script to switch Prisma schema between SQLite (local) and PostgreSQL (production)
 * Usage:
 *   node scripts/switch-db.js sqlite    # Switch to SQLite for local development
 *   node scripts/switch-db.js postgres  # Switch to PostgreSQL for production
 */

const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
const configPath = path.join(__dirname, '..', 'prisma.config.ts');
const schemaContent = fs.readFileSync(schemaPath, 'utf-8');
const configContent = fs.readFileSync(configPath, 'utf-8');

const provider = process.argv[2];

if (!provider || !['sqlite', 'postgres', 'postgresql'].includes(provider)) {
  console.error('Usage: node scripts/switch-db.js [sqlite|postgres]');
  process.exit(1);
}

const targetProvider = provider === 'sqlite' ? 'sqlite' : 'postgresql';
const currentProvider = schemaContent.match(/provider\s*=\s*"(\w+)"/)?.[1];

// Update schema.prisma provider
if (currentProvider !== targetProvider) {
  const updatedSchema = schemaContent.replace(
    /provider\s*=\s*"\w+"/,
    `provider = "${targetProvider}"`
  );
  fs.writeFileSync(schemaPath, updatedSchema, 'utf-8');
  console.log(`✅ Switched Prisma schema to ${targetProvider}`);
} else {
  console.log(`Schema is already set to ${targetProvider}`);
}

// Update prisma.config.ts default URL based on provider
// This is just for the default fallback - actual URL comes from DATABASE_URL env var
const defaultUrl = targetProvider === 'sqlite' 
  ? 'file:./dev.db' 
  : 'postgresql://user:password@localhost:5432/database';

const updatedConfig = configContent.replace(
  /const url = .*;/,
  `const url = process.env.DATABASE_URL ?? "${defaultUrl}";`
);
fs.writeFileSync(configPath, updatedConfig, 'utf-8');

// Regenerate Prisma client
const { execSync } = require('child_process');
console.log('🔄 Regenerating Prisma client...');
try {
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('✅ Prisma client regenerated');
} catch (error) {
  console.error('❌ Failed to regenerate Prisma client');
  process.exit(1);
}

