import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role

    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const url = new URL(request.url)
    const search = url.searchParams.get("search") || ""
    const roleFilter = url.searchParams.get("role") || ""
    const statusFilter = url.searchParams.get("status") || ""
    const page = parseInt(url.searchParams.get("page") || "1")
    const limit = parseInt(url.searchParams.get("limit") || "20")
    const skip = (page - 1) * limit

    const where: any = {}

    if (search) {
        where.OR = [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } }
        ]
    }

    if (roleFilter) {
        where.role = roleFilter.toUpperCase()
    }

    if (statusFilter) {
        where.isActive = statusFilter === "active"
    }

    const [total, users] = await Promise.all([
        prisma.user.count({ where }),
        prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                lastLogin: true,
                _count: {
                    select: {
                        resources: true,
                        newsPosts: true,
                        forumPosts: true
                    }
                }
            },
            orderBy: { createdAt: "desc" },
            skip,
            take: limit
        })
    ])

    const formattedUsers = users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.toLowerCase(),
        status: user.isActive ? "active" : "inactive",
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        resourcesCount: user._count.resources,
        newsCount: user._count.newsPosts,
        forumPostsCount: user._count.forumPosts
    }))

    return NextResponse.json({
        users: formattedUsers,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    })
}

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role

    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const schema = z.object({
        name: z.string()
            .min(2, "Name must be at least 2 characters")
            .max(100, "Name is too long (max 100 characters)")
            .regex(/^[a-zA-Z\s'-]+$/, "Name can only contain letters, spaces, hyphens, and apostrophes"),
        email: z.string()
            .email("Enter a valid email address")
            .max(255, "Email is too long"),
        password: z.string()
            .min(8, "Password must be at least 8 characters")
            .max(100, "Password is too long")
            .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
            .regex(/[a-z]/, "Password must contain at least one lowercase letter")
            .regex(/[0-9]/, "Password must contain at least one number"),
        role: z.enum(["ADMIN", "EDUCATOR", "STUDENT"]),
        isActive: z.boolean().optional()
    })

    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { name, email, password, role: userRole, isActive = true } = parsed.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
        return NextResponse.json({ error: "User with this email already exists" }, { status: 400 })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
        data: {
            name,
            email,
            passwordHash,
            role: userRole,
            isActive
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true
        }
    })

    return NextResponse.json({ user })
}

export async function PUT(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role

    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const schema = z.object({
        id: z.string().min(1),
        name: z.string().min(2).optional(),
        email: z.string().email().optional(),
        role: z.enum(["ADMIN", "EDUCATOR", "STUDENT"]).optional(),
        isActive: z.boolean().optional(),
        password: z.string().min(6).optional()
    })

    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { id, ...updateData } = parsed.data

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { id } })
    if (!existingUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // If email is being changed, check for duplicates
    if (updateData.email && updateData.email !== existingUser.email) {
        const emailExists = await prisma.user.findUnique({ where: { email: updateData.email } })
        if (emailExists) {
            return NextResponse.json({ error: "Email already in use" }, { status: 400 })
        }
    }

    // Hash password if provided
    if (updateData.password) {
        (updateData as any).passwordHash = await bcrypt.hash(updateData.password, 12)
        delete (updateData as any).password
    }

    const updatedUser = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
            lastLogin: true
        }
    })

    return NextResponse.json({ user: updatedUser })
}

export async function DELETE(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role

    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const schema = z.object({
        id: z.string().min(1)
    })

    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { id } = parsed.data

    // Check if user exists
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Prevent deleting the last admin
    if (user.role === "ADMIN") {
        const adminCount = await prisma.user.count({ where: { role: "ADMIN" } })
        if (adminCount <= 1) {
            return NextResponse.json({ error: "Cannot delete the last admin user" }, { status: 400 })
        }
    }

    // Delete user and related data
    await prisma.user.delete({ where: { id } })

    return NextResponse.json({ success: true })
}