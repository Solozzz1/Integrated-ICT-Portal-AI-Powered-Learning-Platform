const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function createTestAccounts() {
    console.log('🌱 Creating test accounts for Zimbabwe ICT Portal...')
    console.log('='.repeat(60))

    try {
        // Hash passwords (matching seed.cjs for consistency)
        const adminPassword = await bcrypt.hash('admin123', 10)
        const educatorPassword = await bcrypt.hash('educator123', 10)
        const studentPassword = await bcrypt.hash('student123', 10)

        // Create Admin User (matching seed.cjs)
        const admin = await prisma.user.upsert({
            where: { email: 'admin@ict.gov.zw' },
            update: {},
            create: {
                email: 'admin@ict.gov.zw',
                name: 'System Administrator',
                passwordHash: adminPassword,
                role: 'ADMIN',
                isActive: true,
                lastLogin: new Date(),
            },
        })
        console.log('✅ Admin user created:', admin.email)

        // Create Educator User (matching seed.cjs)
        const educator = await prisma.user.upsert({
            where: { email: 'educator@ict.gov.zw' },
            update: {},
            create: {
                email: 'educator@ict.gov.zw',
                name: 'John Educator',
                passwordHash: educatorPassword,
                role: 'EDUCATOR',
                isActive: true,
                lastLogin: new Date(),
            },
        })
        console.log('✅ Educator created:', educator.email)

        // Create Student User (matching seed.cjs)
        const student = await prisma.user.upsert({
            where: { email: 'student@ict.gov.zw' },
            update: {},
            create: {
                email: 'student@ict.gov.zw',
                name: 'Jane Student',
                passwordHash: studentPassword,
                role: 'STUDENT',
                isActive: true,
                lastLogin: new Date(),
            },
        })
        console.log('✅ Student created:', student.email)

        console.log('\n🎉 Test accounts created successfully!')
        console.log('\n📋 Account Credentials:')
        console.log('┌─────────────────────────────────────────────────────────────┐')
        console.log('│                    ADMIN ACCOUNT                           │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: admin@ict.gov.zw                                    │')
        console.log('│ Password: admin123                                         │')
        console.log('│ Role: ADMIN                                                │')
        console.log('└─────────────────────────────────────────────────────────────┘')
        console.log('\n┌─────────────────────────────────────────────────────────────┐')
        console.log('│                  EDUCATOR ACCOUNT                          │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: educator@ict.gov.zw                                 │')
        console.log('│ Password: educator123                                      │')
        console.log('│ Role: EDUCATOR                                             │')
        console.log('└─────────────────────────────────────────────────────────────┘')
        console.log('\n┌─────────────────────────────────────────────────────────────┐')
        console.log('│                  STUDENT ACCOUNT                           │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: student@ict.gov.zw                                  │')
        console.log('│ Password: student123                                       │')
        console.log('│ Role: STUDENT                                              │')
        console.log('└─────────────────────────────────────────────────────────────┘')
        console.log('\n🚀 You can now test the application with these accounts!')
        console.log('💡 These credentials match the seed data in prisma/seed.cjs')

    } catch (error) {
        console.error('❌ Error creating test accounts:', error)
        process.exit(1)
    } finally {
        await prisma.$disconnect()
    }
}

createTestAccounts()
