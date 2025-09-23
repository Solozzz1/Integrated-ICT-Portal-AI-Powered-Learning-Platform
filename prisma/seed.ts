import { PrismaClient, Role } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    const users = [
        {
            email: "admin@ict.gov.zw",
            name: "System Administrator",
            role: Role.ADMIN,
            password: "admin123",
        },
        {
            email: "educator@ict.gov.zw",
            name: "John Educator",
            role: Role.EDUCATOR,
            password: "educator123",
        },
        {
            email: "student@ict.gov.zw",
            name: "Jane Student",
            role: Role.STUDENT,
            password: "student123",
        },
    ]

    for (const u of users) {
        const hash = await bcrypt.hash(u.password, 10)
        await prisma.user.upsert({
            where: { email: u.email },
            update: {},
            create: {
                email: u.email,
                name: u.name,
                role: u.role,
                passwordHash: hash,
                isActive: true,
            },
        })
    }

    console.log("Seed completed")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
