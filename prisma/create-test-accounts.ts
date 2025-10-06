import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function createTestAccounts() {
    console.log('🌱 Creating test accounts...')

    // Hash passwords
    const adminPassword = await bcrypt.hash('Admin123!@#', 10)
    const educatorPassword = await bcrypt.hash('Educator123!@#', 10)
    const studentPassword = await bcrypt.hash('Student123!@#', 10)

    try {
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

        console.log('🎉 Test accounts created successfully!')

    } catch (error) {
        console.error('❌ Error creating test accounts:', error)
    } finally {
        await prisma.$disconnect()
    }
}

createTestAccounts()
