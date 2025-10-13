#!/usr/bin/env node

/**
 * Environment Setup Script
 * Helps create .env.local with proper configuration
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function generateSecret() {
    return crypto.randomBytes(32).toString('hex');
}

// Helper function to validate and clean URLs
function validateAndCleanUrl(url) {
    if (!url) return 'http://localhost:3000';

    // Remove any comma-separated values and take the first URL
    const cleanUrl = url.split(',')[0].trim();

    try {
        new URL(cleanUrl);
        return cleanUrl;
    } catch (error) {
        console.warn(`Invalid URL detected: ${url}, using fallback: http://localhost:3000`);
        return 'http://localhost:3000';
    }
}

function createEnvFile() {
    const envPath = path.join(process.cwd(), '.env.local');

    // Check if .env.local already exists
    if (fs.existsSync(envPath)) {
        console.log('📄 .env.local already exists. Skipping creation.');
        console.log('💡 If you need to regenerate it, delete the existing file first.');
        return;
    }

    const secret = generateSecret();

    const envContent = `# ICT Portal Environment Configuration
# Generated on: ${new Date().toISOString()}

# Database
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="${secret}"

# Base URL for the application
NEXT_PUBLIC_BASE_URL="http://localhost:3000"

# OAuth Providers (update with your actual values)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# OpenAI
OPENAI_API_KEY="your-openai-api-key"
OPENAI_MODEL="gpt-3.5-turbo"

# Zoom API
ZOOM_ACCOUNT_ID="your-zoom-account-id"
ZOOM_CLIENT_ID="your-zoom-client-id"
ZOOM_CLIENT_SECRET="your-zoom-client-secret"

# Sentry (Error Tracking)
NEXT_PUBLIC_SENTRY_DSN="your-sentry-dsn"
SENTRY_AUTH_TOKEN="your-sentry-auth-token"
SENTRY_ORG="your-sentry-org"
SENTRY_PROJECT="ict-portal"

# File Storage
STORAGE_TYPE="local"
S3_BUCKET="your-s3-bucket"
S3_REGION="your-s3-region"
S3_ACCESS_KEY_ID="your-s3-access-key"
S3_SECRET_ACCESS_KEY="your-s3-secret-key"
S3_ENDPOINT="your-s3-endpoint"

# Vercel (for deployment)
VERCEL_TOKEN="your-vercel-token"
ORG_ID="your-org-id"
PROJECT_ID="your-project-id"

# Application Settings
TIMEZONE="Africa/Harare"
NEXT_PUBLIC_TIMEZONE="Africa/Harare"
`;

    try {
        fs.writeFileSync(envPath, envContent);
        console.log('✅ Created .env.local file successfully!');
        console.log('🔐 Generated secure NEXTAUTH_SECRET');
        console.log('');
        console.log('📝 Next steps:');
        console.log('1. Update DATABASE_URL with your PostgreSQL connection string');
        console.log('2. Add your OAuth provider credentials (Google, GitHub)');
        console.log('3. Add your OpenAI API key if using AI features');
        console.log('4. Add your Zoom API credentials if using video features');
        console.log('5. Run: pnpm dev');
    } catch (error) {
        console.error('❌ Failed to create .env.local:', error.message);
        process.exit(1);
    }
}

function main() {
    console.log('🔧 ICT Portal Environment Setup\n');
    createEnvFile();
}

if (require.main === module) {
    main();
}

module.exports = { createEnvFile, generateSecret };