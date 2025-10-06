#!/usr/bin/env node

/**
 * Environment URL Fix Script
 * Fixes comma-separated URLs in .env.local that cause NextAuth errors
 */

const fs = require('fs');
const path = require('path');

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

function fixEnvFile() {
    const envPath = path.join(process.cwd(), '.env.local');

    // Check if .env.local exists
    if (!fs.existsSync(envPath)) {
        console.log('❌ No .env.local file found. Nothing to fix.');
        return false;
    }

    console.log('🔧 Checking .env.local for URL issues...\n');

    // Read the current content
    const content = fs.readFileSync(envPath, 'utf8');
    let updatedContent = content;
    let hasChanges = false;

    // Fix NEXTAUTH_URL
    const nextAuthUrlMatch = content.match(/NEXTAUTH_URL=(.+)/);
    if (nextAuthUrlMatch) {
        const currentUrl = nextAuthUrlMatch[1].trim();
        const cleanUrl = validateAndCleanUrl(currentUrl);

        if (currentUrl !== cleanUrl) {
            console.log(`🔧 Fixing NEXTAUTH_URL:`);
            console.log(`   Before: ${currentUrl}`);
            console.log(`   After:  ${cleanUrl}`);
            updatedContent = updatedContent.replace(/NEXTAUTH_URL=.+/, `NEXTAUTH_URL=${cleanUrl}`);
            hasChanges = true;
        } else {
            console.log(`✅ NEXTAUTH_URL is already correct: ${cleanUrl}`);
        }
    }

    // Fix NEXT_PUBLIC_BASE_URL
    const baseUrlMatch = content.match(/NEXT_PUBLIC_BASE_URL=(.+)/);
    if (baseUrlMatch) {
        const currentUrl = baseUrlMatch[1].trim();
        const cleanUrl = validateAndCleanUrl(currentUrl);

        if (currentUrl !== cleanUrl) {
            console.log(`🔧 Fixing NEXT_PUBLIC_BASE_URL:`);
            console.log(`   Before: ${currentUrl}`);
            console.log(`   After:  ${cleanUrl}`);
            updatedContent = updatedContent.replace(/NEXT_PUBLIC_BASE_URL=.+/, `NEXT_PUBLIC_BASE_URL=${cleanUrl}`);
            hasChanges = true;
        } else {
            console.log(`✅ NEXT_PUBLIC_BASE_URL is already correct: ${cleanUrl}`);
        }
    }

    // Write the updated content if there were changes
    if (hasChanges) {
        fs.writeFileSync(envPath, updatedContent);
        console.log('\n✅ Environment file has been fixed!');
        console.log('🔄 Please restart your development server for changes to take effect.');
        return true;
    } else {
        console.log('\n✅ No URL issues found in .env.local file.');
        return false;
    }
}

function main() {
    console.log('🔧 ICT Portal Environment URL Fixer\n');

    const wasFixed = fixEnvFile();

    if (wasFixed) {
        console.log('\n📝 Summary:');
        console.log('- Removed comma-separated URLs');
        console.log('- Ensured single valid URLs for NextAuth');
        console.log('- Fixed NEXT_PUBLIC_BASE_URL configuration');
        console.log('\n🚀 You can now restart your development server:');
        console.log('   pnpm dev');
    }
}

if (require.main === module) {
    main();
}

module.exports = { fixEnvFile, validateAndCleanUrl };
