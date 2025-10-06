import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

const registerSchema = z.object({
    email: z.string()
        .email("Enter a valid email address")
        .max(255, "Email is too long"),
    password: z.string()
        .min(8, "Password must be at least 8 characters")
        .max(100, "Password is too long")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[a-z]/, "Password must contain at least one lowercase letter")
        .regex(/[0-9]/, "Password must contain at least one number"),
    name: z.string()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name is too long (max 100 characters)")
        .regex(/^[a-zA-Z\s'-]+$/, "Name can only contain letters, spaces, hyphens, and apostrophes"),
    role: z.enum(["educator", "student"]).default("student"),
    department: z.string().max(100, "Department name is too long").optional(),
    phone: z.string().max(20, "Phone number is too long").optional(),
})

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const parsed = registerSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
        }

        const { email, password, name, role, department, phone } = parsed.data

        const existing = await prisma.user.findUnique({ where: { email } })
        if (existing) {
            return NextResponse.json({ error: "Email already exists" }, { status: 409 })
        }

        const passwordHash = await bcrypt.hash(password, 10)

        // Map string role to Prisma Role enum
        const roleEnum = role === "educator" ? "EDUCATOR" : "STUDENT"

        const user = await prisma.user.create({
            data: {
                email,
                name,
                passwordHash,
                role: roleEnum as any,
                isActive: true,
            },
        })

        return NextResponse.json({
            success: true,
            user: { id: user.id, email: user.email, name: user.name, role: user.role },
            message: "Account created successfully",
        })
    } catch (e) {
        return NextResponse.json({ error: "Failed to register" }, { status: 500 })
    }
}


