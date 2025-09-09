#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Migrating from SQLite to PostgreSQL...\n');

try {
  // Step 1: Remove existing migrations (they're SQLite-specific)
  console.log('1. Cleaning up SQLite migrations...');
  const migrationsDir = path.join(__dirname, 'prisma', 'migrations');
  if (fs.existsSync(migrationsDir)) {
    fs.rmSync(migrationsDir, { recursive: true, force: true });
    console.log('✅ Removed SQLite migrations');
  }

  // Step 2: Remove SQLite database file
  const dbFile = path.join(__dirname, 'prisma', 'dev.db');
  if (fs.existsSync(dbFile)) {
    fs.unlinkSync(dbFile);
    console.log('✅ Removed SQLite database file');
  }

  // Step 3: Generate Prisma client for PostgreSQL
  console.log('\n2. Generating Prisma client for PostgreSQL...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('✅ Generated Prisma client');

  // Step 4: Push schema to PostgreSQL database
  console.log('\n3. Pushing schema to PostgreSQL database...');
  execSync('npx prisma db push', { stdio: 'inherit' });
  console.log('✅ Schema pushed to PostgreSQL');

  // Step 5: Seed the database
  console.log('\n4. Seeding the database with initial data...');
  execSync('npx prisma db seed', { stdio: 'inherit' });
  console.log('✅ Database seeded successfully');

  console.log('\n🎉 Migration to PostgreSQL completed successfully!');
  console.log('\nYou can now:');
  console.log('- Start the server: npm run dev');
  console.log('- View the database: npx prisma studio');
  console.log('- Test the API endpoints');

} catch (error) {
  console.error('\n❌ Migration failed:', error.message);
  console.log('\nTroubleshooting:');
  console.log('1. Make sure your PostgreSQL database is accessible');
  console.log('2. Check your DATABASE_URL in .env file');
  console.log('3. Ensure you have internet connection to reach Neon database');
  process.exit(1);
}
