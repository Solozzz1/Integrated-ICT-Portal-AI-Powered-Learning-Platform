#!/usr/bin/env node

/**
 * ZIMBABWE ICT PORTAL - AUTOMATED MIGRATION SETUP SCRIPT
 *
 * This script automates the setup process for migrating the project
 * to a new Windows machine. It checks prerequisites, creates necessary
 * files, and guides through the migration process.
 *
 * ⚠️ WINDOWS USERS: This is a JavaScript file, NOT an executable!
 * 
 * ❌ WRONG: Double-clicking this file will open it in an editor
 * ❌ WRONG: Running "migrate-setup.js" will fail
 * 
 * ✅ CORRECT Usage:
 *    node scripts/migrate-setup.js
 * 
 * OR use the automated batch file:
 *    setup-migration.bat
 * 
 * OR use the PowerShell script:
 *    .\setup-migration.ps1
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const readline = require('readline');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// Helper function to print colored messages
function print(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

function printHeader(message) {
  print('\n' + '='.repeat(60), 'cyan');
  print(message, 'bright');
  print('='.repeat(60), 'cyan');
}

function printSuccess(message) {
  print('✓ ' + message, 'green');
}

function printError(message) {
  print('✗ ' + message, 'red');
}

function printWarning(message) {
  print('⚠ ' + message, 'yellow');
}

function printInfo(message) {
  print('ℹ ' + message, 'blue');
}

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

// Check if command exists
function commandExists(command) {
  try {
    execSync(`where ${command}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

// Get command version
function getVersion(command, versionFlag = '--version') {
  try {
    const output = execSync(`${command} ${versionFlag}`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
    return output.trim().split('\n')[0];
  } catch {
    return 'Unknown';
  }
}

// Check prerequisites
async function checkPrerequisites() {
  printHeader('STEP 1: CHECKING PREREQUISITES');

  const checks = {
    node: { command: 'node', minVersion: '18.0.0', versionFlag: '--version' },
    pnpm: { command: 'pnpm', minVersion: '8.0.0', versionFlag: '--version' },
    psql: { command: 'psql', minVersion: '14.0.0', versionFlag: '--version' },
    git: { command: 'git', minVersion: '2.0.0', versionFlag: '--version' }
  };

  let allPassed = true;

  for (const [name, check] of Object.entries(checks)) {
    if (commandExists(check.command)) {
      const version = getVersion(check.command, check.versionFlag);
      printSuccess(`${name} is installed: ${version}`);
    } else {
      printError(`${name} is NOT installed (required: ${check.minVersion}+)`);
      allPassed = false;
    }
  }

  if (!allPassed) {
    printError('\nSome prerequisites are missing!');
    printInfo('Please install the missing software and run this script again.');
    printInfo('Refer to DATABASE_MIGRATION_GUIDE.md for installation instructions.');
    process.exit(1);
  }

  printSuccess('\n✓ All prerequisites are installed!');
}

// Check if .env.local exists
function checkEnvFile() {
  printHeader('STEP 2: CHECKING ENVIRONMENT CONFIGURATION');

  const envPath = path.join(process.cwd(), '.env.local');

  if (fs.existsSync(envPath)) {
    printSuccess('.env.local file exists');
    return true;
  } else {
    printWarning('.env.local file does NOT exist');
    return false;
  }
}

// Create .env.local from template
async function createEnvFile() {
  const envExamplePath = path.join(process.cwd(), '.env.example');
  const envPath = path.join(process.cwd(), '.env.local');

  if (!fs.existsSync(envExamplePath)) {
    printError('.env.example template file not found!');
    printInfo('Creating a basic .env.local file...');

    const basicEnv = `# Database
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="${require('crypto').randomBytes(32).toString('base64')}"

# OpenAI (Optional)
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-3.5-turbo"

# Zoom (Optional)
ZOOM_ACCOUNT_ID=""
ZOOM_CLIENT_ID=""
ZOOM_CLIENT_SECRET=""
`;

    fs.writeFileSync(envPath, basicEnv);
    printSuccess('.env.local file created with default values');
  } else {
    fs.copyFileSync(envExamplePath, envPath);
    printSuccess('.env.local file created from template');
  }

  printWarning('\nIMPORTANT: You must edit .env.local and set the following:');
  printInfo('  1. DATABASE_URL - Replace YOUR_PASSWORD with your PostgreSQL password');
  printInfo('  2. NEXTAUTH_SECRET - Already generated for you');
  printInfo('  3. OPENAI_API_KEY - Optional, for AI Assistant feature');
  printInfo('  4. ZOOM credentials - Optional, for webinar feature');
}

// Test database connection
function testDatabaseConnection() {
  printHeader('STEP 3: TESTING DATABASE CONNECTION');

  require('dotenv').config({ path: '.env.local' });

  const dbUrl = process.env.DATABASE_URL;

  if (!dbUrl || dbUrl.includes('YOUR_PASSWORD')) {
    printError('DATABASE_URL is not configured in .env.local');
    printInfo('Please edit .env.local and set your DATABASE_URL');
    return false;
  }

  printInfo('Testing database connection...');

  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    // Test connection
    prisma.$connect()
      .then(() => {
        printSuccess('Database connection successful!');
        return prisma.$disconnect();
      })
      .catch((error) => {
        printError('Database connection failed!');
        printError('Error: ' + error.message);
        printInfo('\nPlease check:');
        printInfo('  1. PostgreSQL service is running');
        printInfo('  2. Database "zimbabwe_ict_portal" exists');
        printInfo('  3. Username and password are correct');
        printInfo('  4. Port 5432 is accessible');
      });
  } catch (error) {
    printWarning('Could not test database connection');
    printInfo('Will verify during migration step');
  }
}

// Run Prisma migrations
async function runMigrations() {
  printHeader('STEP 4: RUNNING DATABASE MIGRATIONS');

  printInfo('Generating Prisma Client...');
  try {
    execSync('npx prisma generate', { stdio: 'inherit' });
    printSuccess('Prisma Client generated successfully');
  } catch (error) {
    printError('Failed to generate Prisma Client');
    printError('Error: ' + error.message);
    return false;
  }

  printInfo('\nApplying database migrations...');
  try {
    execSync('npx prisma migrate deploy', { stdio: 'inherit' });
    printSuccess('Database migrations applied successfully');
  } catch (error) {
    printError('Failed to apply migrations');
    printError('Error: ' + error.message);
    printInfo('\nTroubleshooting:');
    printInfo('  1. Check database connection');
    printInfo('  2. Verify database exists');
    printInfo('  3. Ensure user has CREATE/ALTER/DROP permissions');
    return false;
  }

  return true;
}

// Run seed script
async function runSeed() {
  printHeader('STEP 5: SEEDING DATABASE WITH SAMPLE DATA');

  const answer = await question('Do you want to seed the database with sample data? (y/n): ');

  if (answer.toLowerCase() !== 'y' && answer.toLowerCase() !== 'yes') {
    printInfo('Skipping database seeding');
    return;
  }

  printInfo('Running seed script...');
  try {
    execSync('npx prisma db seed', { stdio: 'inherit' });
    printSuccess('Database seeded successfully!');

    printInfo('\nTest accounts created:');
    printInfo('  Admin:    admin@ict.gov.zw / admin123');
    printInfo('  Educator: educator@ict.gov.zw / educator123');
    printInfo('  Student:  student@ict.gov.zw / student123');
  } catch (error) {
    printError('Failed to seed database');
    printError('Error: ' + error.message);
    printWarning('\nYou can run seeding manually later with: npx prisma db seed');
  }
}

// Install dependencies
async function installDependencies() {
  printHeader('STEP 0: INSTALLING DEPENDENCIES');

  const nodeModulesExists = fs.existsSync(path.join(process.cwd(), 'node_modules'));

  if (nodeModulesExists) {
    const answer = await question('node_modules already exists. Reinstall? (y/n): ');
    if (answer.toLowerCase() !== 'y' && answer.toLowerCase() !== 'yes') {
      printInfo('Skipping dependency installation');
      return;
    }
  }

  printInfo('Installing dependencies with pnpm...');
  printWarning('This may take 2-5 minutes depending on internet speed...');

  try {
    execSync('pnpm install', { stdio: 'inherit' });
    printSuccess('Dependencies installed successfully!');
  } catch (error) {
    printError('Failed to install dependencies');
    printError('Error: ' + error.message);
    printInfo('\nTry running manually: pnpm install');
    process.exit(1);
  }
}

// Final verification
function finalVerification() {
  printHeader('STEP 6: FINAL VERIFICATION');

  const checks = [
    { file: '.env.local', name: 'Environment file' },
    { file: 'node_modules', name: 'Dependencies' },
    { file: 'node_modules/@prisma/client', name: 'Prisma Client' }
  ];

  let allPassed = true;

  for (const check of checks) {
    const exists = fs.existsSync(path.join(process.cwd(), check.file));
    if (exists) {
      printSuccess(`${check.name} - OK`);
    } else {
      printError(`${check.name} - MISSING`);
      allPassed = false;
    }
  }

  if (allPassed) {
    printSuccess('\n✓ All verification checks passed!');
  } else {
    printError('\n✗ Some verification checks failed');
  }
}

// Print next steps
function printNextSteps() {
  printHeader('SETUP COMPLETE!');

  printSuccess('✓ Migration setup completed successfully!\n');

  printInfo('NEXT STEPS:');
  print('\n1. Edit .env.local file:', 'yellow');
  printInfo('   - Set your PostgreSQL password in DATABASE_URL');
  printInfo('   - Add OPENAI_API_KEY for AI Assistant (optional)');
  printInfo('   - Add ZOOM credentials for webinars (optional)');

  print('\n2. Start the development server:', 'yellow');
  printInfo('   pnpm dev');

  print('\n3. Open your browser:', 'yellow');
  printInfo('   http://localhost:3000');

  print('\n4. Login with test account:', 'yellow');
  printInfo('   Email: admin@ict.gov.zw');
  printInfo('   Password: admin123');

  print('\n5. Explore the system:', 'yellow');
  printInfo('   - Dashboard with stats and widgets');
  printInfo('   - Learning resources and courses');
  printInfo('   - News articles and forum discussions');
  printInfo('   - Study groups and AI assistant');

  print('\nFOR HELP:', 'cyan');
  printInfo('   - See DATABASE_MIGRATION_GUIDE.md for detailed instructions');
  printInfo('   - See SYSTEM_MANUAL.md for user guide');
  printInfo('   - Run: pnpm dev to start development server');

  printHeader('ENJOY USING ZIMBABWE ICT PORTAL!');
}

// Main setup function
async function main() {
  print('\n');
  printHeader('ZIMBABWE ICT PORTAL - AUTOMATED MIGRATION SETUP');
  printInfo('This script will help you set up the project on a new machine\n');

  try {
    // Step 0: Install dependencies
    await installDependencies();

    // Step 1: Check prerequisites
    await checkPrerequisites();

    // Step 2: Check/create .env.local
    const envExists = checkEnvFile();
    if (!envExists) {
      const createEnv = await question('\nCreate .env.local file now? (y/n): ');
      if (createEnv.toLowerCase() === 'y' || createEnv.toLowerCase() === 'yes') {
        await createEnvFile();
        printWarning('\nPlease edit .env.local and set your database password');
        printInfo('After editing, run this script again to continue setup\n');
        rl.close();
        return;
      }
    }

    // Step 3: Test database connection
    testDatabaseConnection();

    // Step 4: Run migrations
    const migrationSuccess = await runMigrations();
    if (!migrationSuccess) {
      printError('\nSetup failed at migration step');
      printInfo('Please fix the errors and run this script again');
      rl.close();
      return;
    }

    // Step 5: Seed database
    await runSeed();

    // Step 6: Final verification
    finalVerification();

    // Print next steps
    printNextSteps();

    rl.close();
  } catch (error) {
    printError('\nSetup failed with error:');
    printError(error.message);
    printInfo('\nPlease check the error and run the script again');
    rl.close();
    process.exit(1);
  }
}

// Run the setup
main();
