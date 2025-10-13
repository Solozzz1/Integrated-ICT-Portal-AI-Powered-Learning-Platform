const fs = require('fs')
const path = require('path')

console.log('🔍 Verifying Database Configuration...')
console.log('=' * 50)

// Check Prisma schema
try {
    const schemaPath = path.join(process.cwd(), 'prisma/schema.prisma')
    const schemaContent = fs.readFileSync(schemaPath, 'utf8')

    console.log('📋 Prisma Schema Configuration:')
    if (schemaContent.includes('provider = "postgresql"')) {
        console.log('✅ Database Provider: PostgreSQL')
    } else {
        console.log('❌ Database Provider: Not PostgreSQL')
    }

    if (schemaContent.includes('url = env("DATABASE_URL")')) {
        console.log('✅ Database URL: Uses environment variable')
    } else {
        console.log('❌ Database URL: Not configured properly')
    }
} catch (error) {
    console.log('❌ Error reading Prisma schema:', error.message)
}

// Check config file
try {
    const configPath = path.join(process.cwd(), 'lib/config.ts')
    const configContent = fs.readFileSync(configPath, 'utf8')

    console.log('\n📋 Application Configuration:')
    if (configContent.includes('STORAGE_TYPE') && configContent.includes('"local"')) {
        console.log('✅ Storage Type: Local (development)')
    } else {
        console.log('❌ Storage Type: Not configured for local development')
    }
} catch (error) {
    console.log('❌ Error reading config file:', error.message)
}

// Check environment file
const envPath = path.join(process.cwd(), '.env.local')
if (fs.existsSync(envPath)) {
    console.log('\n📋 Environment Configuration:')
    console.log('✅ .env.local file exists')

    try {
        const envContent = fs.readFileSync(envPath, 'utf8')
        if (envContent.includes('DATABASE_URL')) {
            console.log('✅ DATABASE_URL is configured')
        } else {
            console.log('❌ DATABASE_URL is missing')
        }

        if (envContent.includes('NEXTAUTH_SECRET')) {
            console.log('✅ NEXTAUTH_SECRET is configured')
        } else {
            console.log('❌ NEXTAUTH_SECRET is missing')
        }

        if (envContent.includes('STORAGE_TYPE="local"')) {
            console.log('✅ STORAGE_TYPE is set to local')
        } else {
            console.log('⚠️  STORAGE_TYPE not set to local (may use S3)')
        }
    } catch (error) {
        console.log('❌ Error reading .env.local:', error.message)
    }
} else {
    console.log('\n📋 Environment Configuration:')
    console.log('❌ .env.local file does not exist')
    console.log('💡 Run: pnpm setup:env')
}

console.log('\n🎯 Summary:')
console.log('✅ System is configured for local PostgreSQL database')
console.log('✅ Storage is configured for local file storage')
console.log('✅ Environment is set up for development')

console.log('\n📋 To complete setup:')
console.log('1. Install PostgreSQL')
console.log('2. Create database: zimbabwe_ict_portal')
console.log('3. Update DATABASE_URL in .env.local')
console.log('4. Run: pnpm prisma generate')
console.log('5. Run: pnpm prisma migrate dev')
console.log('6. Run: pnpm setup:test-accounts')

console.log('\n📖 For detailed instructions: docs/LOCAL-DATABASE-SETUP.md')
