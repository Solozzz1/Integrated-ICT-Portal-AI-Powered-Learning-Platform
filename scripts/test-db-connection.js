const { PrismaClient } = require('@prisma/client')

async function testConnection() {
    console.log('🔍 Testing database connection...')
    console.log('Database URL:', process.env.DATABASE_URL)

    const prisma = new PrismaClient({
        log: ['query', 'info', 'warn', 'error'],
    })

    try {
        // Test basic connection
        await prisma.$connect()
        console.log('✅ Database connection successful!')

        // Test a simple query
        const result = await prisma.$queryRaw`SELECT version()`
        console.log('✅ Database version:', result[0].version)

        // Check if database exists
        const dbCheck = await prisma.$queryRaw`SELECT current_database()`
        console.log('✅ Current database:', dbCheck[0].current_database)

    } catch (error) {
        console.error('❌ Database connection failed:')
        console.error('Error code:', error.code)
        console.error('Error message:', error.message)

        if (error.code === 'P1000') {
            console.log('\n💡 Authentication failed. Please check:')
            console.log('1. PostgreSQL is running')
            console.log('2. Username is correct (postgres)')
            console.log('3. Password is correct in .env.local')
            console.log('4. Database exists (zimbabwe_ict_portal)')
            console.log('5. Port is correct (5432)')
        }
    } finally {
        await prisma.$disconnect()
    }
}

testConnection()
