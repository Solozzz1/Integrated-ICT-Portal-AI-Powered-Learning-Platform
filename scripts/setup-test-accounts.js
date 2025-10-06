const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function createTestAccounts() {
    console.log('🌱 Creating test accounts for Zimbabwe ICT Portal...')
    console.log('=' * 60)

    try {
        // Hash passwords
        const adminPassword = await bcrypt.hash('Admin123!@#', 10)
        const educatorPassword = await bcrypt.hash('Educator123!@#', 10)
        const studentPassword = await bcrypt.hash('Student123!@#', 10)

        // Create Admin User
        const admin = await prisma.user.upsert({
            where: { email: 'admin@ictportal.co.zw' },
            update: {},
            create: {
                email: 'admin@ictportal.co.zw',
                name: 'System Administrator',
                passwordHash: adminPassword,
                role: 'ADMIN',
                isActive: true,
                lastLogin: new Date(),
            },
        })
        console.log('✅ Admin user created:', admin.email)

        // Create Educator Users
        const educators = [
            {
                email: 'john.mukamuri@ictportal.co.zw',
                name: 'John Mukamuri',
            },
            {
                email: 'sarah.mutasa@ictportal.co.zw',
                name: 'Sarah Mutasa',
            },
            {
                email: 'tendai.chigwada@ictportal.co.zw',
                name: 'Tendai Chigwada',
            },
        ]

        for (const educatorData of educators) {
            const educator = await prisma.user.upsert({
                where: { email: educatorData.email },
                update: {},
                create: {
                    ...educatorData,
                    passwordHash: educatorPassword,
                    role: 'EDUCATOR',
                    isActive: true,
                    lastLogin: new Date(),
                },
            })
            console.log('✅ Educator created:', educator.email)
        }

        // Create Student Users
        const students = [
            {
                email: 'student1@ictportal.co.zw',
                name: 'Tinashe Mupfumira',
            },
            {
                email: 'student2@ictportal.co.zw',
                name: 'Rumbidzai Chiweshe',
            },
            {
                email: 'student3@ictportal.co.zw',
                name: 'Blessing Muchenje',
            },
        ]

        for (const studentData of students) {
            const student = await prisma.user.upsert({
                where: { email: studentData.email },
                update: {},
                create: {
                    ...studentData,
                    passwordHash: studentPassword,
                    role: 'STUDENT',
                    isActive: true,
                    lastLogin: new Date(),
                },
            })
            console.log('✅ Student created:', student.email)
        }

        console.log('\n🎉 Test accounts created successfully!')
        console.log('\n📋 Account Credentials:')
        console.log('┌─────────────────────────────────────────────────────────────┐')
        console.log('│                    ADMIN ACCOUNT                           │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: admin@ictportal.co.zw                               │')
        console.log('│ Password: Admin123!@#                                      │')
        console.log('│ Role: ADMIN                                                │')
        console.log('└─────────────────────────────────────────────────────────────┘')
        console.log('\n┌─────────────────────────────────────────────────────────────┐')
        console.log('│                  EDUCATOR ACCOUNTS                         │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: john.mukamuri@ictportal.co.zw                       │')
        console.log('│ Password: Educator123!@#                                   │')
        console.log('│ Role: EDUCATOR                                             │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: sarah.mutasa@ictportal.co.zw                        │')
        console.log('│ Password: Educator123!@#                                   │')
        console.log('│ Role: EDUCATOR                                             │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: tendai.chigwada@ictportal.co.zw                     │')
        console.log('│ Password: Educator123!@#                                   │')
        console.log('│ Role: EDUCATOR                                             │')
        console.log('└─────────────────────────────────────────────────────────────┘')
        console.log('\n┌─────────────────────────────────────────────────────────────┐')
        console.log('│                  STUDENT ACCOUNTS                          │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: student1@ictportal.co.zw                            │')
        console.log('│ Password: Student123!@#                                    │')
        console.log('│ Role: STUDENT                                              │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: student2@ictportal.co.zw                            │')
        console.log('│ Password: Student123!@#                                    │')
        console.log('│ Role: STUDENT                                              │')
        console.log('├─────────────────────────────────────────────────────────────┤')
        console.log('│ Email: student3@ictportal.co.zw                            │')
        console.log('│ Password: Student123!@#                                    │')
        console.log('│ Role: STUDENT                                              │')
        console.log('└─────────────────────────────────────────────────────────────┘')
        console.log('\n🚀 You can now test the application with these accounts!')

    } catch (error) {
        console.error('❌ Error creating test accounts:', error)
        process.exit(1)
    } finally {
        await prisma.$disconnect()
    }
}

createTestAccounts()
