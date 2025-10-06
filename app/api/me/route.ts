import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import bcrypt from "bcryptjs"

// Normalize role to lowercase for frontend compatibility
const normalizeRole = (role: string) => {
    switch (role.toLowerCase()) {
        case "admin":
        case "administrator":
            return "admin"
        case "educator":
        case "teacher":
        case "instructor":
            return "educator"
        case "student":
        case "learner":
            return "student"
        case "guest":
        case "visitor":
            return "guest"
        default:
            return "student"
    }
}

export async function GET() {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
                lastLogin: true,
                isActive: true
            }
        })

        if (!user) {
            return NextResponse.json({ error: "Not found" }, { status: 404 })
        }

        return NextResponse.json({
            id: user.id,
            email: user.email,
            name: user.name,
            role: normalizeRole(user.role),
            createdAt: user.createdAt,
            lastLogin: user.lastLogin,
            isActive: user.isActive
        })
    } catch (error) {
        console.error("Error in /api/me:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}

export async function PATCH(request: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } })
    if (!user) {
        return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    const body = await request.json().catch(() => ({}))

    const actionSchema = z.object({ action: z.enum(["updateProfile", "changePassword"]) })
    const parsedAction = actionSchema.safeParse(body)
    if (!parsedAction.success) {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }

    if (body.action === "updateProfile") {
        const schema = z.object({
            name: z.string().min(2).optional(),
            email: z.string().email().optional(),
        })
        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
        }

        const updateData: any = {}
        if (parsed.data.name !== undefined) updateData.name = parsed.data.name
        if (parsed.data.email !== undefined) {
            if (parsed.data.email !== user.email) {
                const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } })
                if (existing) {
                    return NextResponse.json({ error: "Email already in use" }, { status: 400 })
                }
            }
            updateData.email = parsed.data.email
        }

        const updated = await prisma.user.update({
            where: { id: user.id },
            data: updateData,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
                lastLogin: true,
                isActive: true,
            },
        })
        return NextResponse.json({
            user: {
                ...updated,
                role: normalizeRole(updated.role)
            }
        })
    }

    if (body.action === "changePassword") {
        const schema = z.object({
            currentPassword: z.string().min(6),
            newPassword: z.string().min(6),
        })
        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
        }

        const isValid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash)
        if (!isValid) {
            return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 })
        }

        const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12)
        await prisma.user.update({ where: { id: user.id }, data: { passwordHash } })
        return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 })
}
