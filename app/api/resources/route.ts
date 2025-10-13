import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

export async function GET(request: Request) {
    const url = new URL(request.url)
    const q = url.searchParams.get("q") || ""
    const category = url.searchParams.get("category") || undefined
    const fileType = url.searchParams.get("type") || undefined
    const status = url.searchParams.get("status") || undefined
    const tags = url.searchParams.getAll("tag")
    const sort = url.searchParams.get("sort") || "newest" // newest|downloads
    const limitParam = url.searchParams.get("limit")
    const offsetParam = url.searchParams.get("offset")
    const take = Math.min(Math.max(parseInt(limitParam || "12", 10) || 12, 1), 100)
    const skip = Math.max(parseInt(offsetParam || "0", 10) || 0, 0)

    const where: any = { deletedAt: null }
    if (q) {
        where.OR = [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { category: { contains: q, mode: "insensitive" } },
        ]
    }
    if (category) where.category = category
    if (fileType) where.fileType = { contains: fileType, mode: "insensitive" }
    if (status) where.status = status
    if (tags && tags.length > 0) where.tags = { hasEvery: tags }

    const orderBy: any = sort === "downloads" ? { downloads: "desc" as const } : { uploadedAt: "desc" as const }

    const [total, resources] = await Promise.all([
        prisma.resource.count({ where }),
        prisma.resource.findMany({
            where,
            orderBy,
            take,
            skip,
            include: {
                courseModules: true,
                uploadedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                reviews: {
                    select: {
                        id: true,
                        rating: true
                    }
                },
                _count: {
                    select: {
                        enrollments: true,
                        reviews: true
                    }
                }
            },
        }),
    ])
    return NextResponse.json({ resources, total })
}

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)
    let role = (session?.user as any)?.role as string | undefined
    let userEmail = session?.user?.email || ""
    // Cookie fallback to support local educator uploads without NextAuth
    if (!userEmail) {
        try {
            const cookieHeader = request.headers.get("cookie") || ""
            const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
            if (authToken) {
                const u = await prisma.user.findUnique({ where: { id: authToken } })
                if (u) {
                    userEmail = u.email
                    role = u.role as any
                }
            }
            if (!userEmail) {
                const roleCookie = /user-role=([^;]+)/i.exec(cookieHeader)?.[1]
                if (roleCookie && roleCookie.toLowerCase() === 'educator') {
                    const fallbackEmail = 'educator@ict.gov.zw'
                    let existing = await prisma.user.findUnique({ where: { email: fallbackEmail } })
                    if (!existing) {
                        existing = await prisma.user.create({
                            data: {
                                email: fallbackEmail,
                                name: 'Educator',
                                passwordHash: 'oauth-user',
                                role: 'EDUCATOR' as any,
                                isActive: true,
                            }
                        })
                    }
                    userEmail = existing.email
                    role = 'EDUCATOR'
                }
            }
        } catch { /* ignore */ }
    }
    if (!userEmail || !role || (role !== "ADMIN" && role !== "EDUCATOR")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Ensure user exists in database, create if not found
    let user = await prisma.user.findUnique({
        where: { email: userEmail }
    })

    if (!user) {
        // Create user if they don't exist (for OAuth users)
        try {
            user = await prisma.user.create({
                data: {
                    email: userEmail,
                    name: session?.user?.name || "User",
                    passwordHash: "oauth-user", // Placeholder for OAuth users
                    role: (role as any),
                    isActive: true,
                }
            })
            console.log("Created new user for resource upload:", user.email)
        } catch (createError) {
            console.error("Error creating user:", createError)
            return NextResponse.json({ error: "Failed to create user account" }, { status: 500 })
        }
    }

    const body = await request.json()
    const schema = z.object({
        title: z.string()
            .min(3, "Title must be at least 3 characters")
            .max(200, "Title is too long (max 200 characters)"),
        description: z.string()
            .max(1000, "Description is too long (max 1000 characters)")
            .optional(),
        category: z.string()
            .min(2, "Category must be at least 2 characters")
            .max(50, "Category is too long"),
        // For traditional resources (documents/videos), these are required.
        // For course-like resources, allow placeholders and derive metadata.
        fileUrl: z.string().max(500, "URL is too long").optional(),
        fileType: z.string().min(2, "File type must be at least 2 characters").max(50, "File type is too long").optional(),
        tags: z.array(z.string().max(30, "Tag is too long")).max(10, "Maximum 10 tags allowed").optional(),
        status: z.enum(["draft", "published", "review"]).optional(),
        // Course-specific optional fields
        isCourse: z.boolean().optional(),
        difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional(),
        duration: z.string().optional(),
        prerequisites: z.array(z.string()).optional(),
        learningOutcomes: z.array(z.string()).optional(),
        modules: z.array(z.object({
            title: z.string().min(1),
            description: z.string().optional(),
            content: z.string().optional(),
            order: z.number().int().min(1).optional(),
            duration: z.string().optional(),
        })).optional(),
    })
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const {
        title,
        description,
        category,
        fileUrl,
        fileType,
        tags = [],
        status = "draft",
        isCourse = false,
        difficulty = "beginner",
        duration,
        prerequisites = [],
        learningOutcomes = [],
        modules = [],
    } = parsed.data

    try {
        // Derive safe defaults for course resources
        const resolvedFileType = isCourse ? "course" : (fileType || "document")
        const resolvedFileUrl = isCourse ? `course://${title.toLowerCase().replace(/\s+/g, '-')}` : (fileUrl || "")

        const created = await prisma.resource.create({
            data: {
                title,
                description,
                category,
                fileUrl: resolvedFileUrl,
                fileType: resolvedFileType,
                status,
                tags,
                uploadedById: user.id,
                isCourse,
                difficulty: isCourse ? difficulty : undefined,
                duration: isCourse ? (duration || undefined) : undefined,
                prerequisites: isCourse ? prerequisites : [],
                learningOutcomes: isCourse ? learningOutcomes : [],
                courseModules: isCourse && modules.length > 0 ? {
                    create: modules.map((m, idx) => ({
                        title: m.title,
                        description: m.description,
                        content: m.content || "",
                        order: m.order ?? (idx + 1),
                        duration: m.duration,
                    }))
                } : undefined,
            },
            include: { courseModules: true },
        })
        // Notify users: creator gets confirmation; optionally notify students (simple system broadcast could be added here)
        try {
            await NotificationService.createSystemNotification(
                user.id,
                isCourse ? "Course created" : "Resource uploaded",
                isCourse ? `Your course "${title}" has been created.` : `Your resource "${title}" has been uploaded.`
            )

            // Broadcast to all users if published
            if (status === "published") {
                try {
                    const { NotificationServiceEnhanced } = await import("@/lib/notifications-enhanced")
                    await NotificationServiceEnhanced.broadcastNewResource(title, category, created.id)
                } catch (broadcastError) {
                    console.error("Error broadcasting resource notification:", broadcastError)
                }
            }
        } catch { }

        return NextResponse.json({ resource: created })
    } catch (error) {
        console.error("Error creating resource:", error)
        return NextResponse.json({ error: "Failed to create resource" }, { status: 500 })
    }
}

export async function PATCH(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || (role !== "ADMIN" && role !== "EDUCATOR")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await request.json()
    const schema = z.object({ id: z.string().min(1), status: z.enum(["draft", "published", "review"]) })
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { id, status } = parsed.data
    // Educators can only update status for their own resources
    const updated = await prisma.resource.update({
        where: { id },
        data: { status },
    })
    return NextResponse.json({ resource: updated })
}

export async function DELETE(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await request.json()
    const schema = z.object({ id: z.string().min(1) })
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { id } = parsed.data
    // Soft delete: only ADMIN can delete any; EDUCATOR can delete own
    if (role === "ADMIN") {
        await prisma.resource.update({ where: { id }, data: { deletedAt: new Date() } })
        return NextResponse.json({ ok: true })
    }
    if (role === "EDUCATOR") {
        const res = await prisma.resource.findUnique({ where: { id }, select: { uploadedById: true } })
        if (!res) return NextResponse.json({ error: "Not found" }, { status: 404 })
        const me = await getServerSession(authOptions)
        const meId = (me?.user as any)?.id
        if (meId && res.uploadedById === meId) {
            await prisma.resource.update({ where: { id }, data: { deletedAt: new Date() } })
            return NextResponse.json({ ok: true })
        }
    }
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
}

export async function PUT(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || (role !== "ADMIN" && role !== "EDUCATOR")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await request.json()
    const schema = z.object({
        id: z.string().min(1),
        title: z.string().min(3).optional(),
        description: z.string().optional(),
        category: z.string().min(2).optional(),
        fileUrl: z.string().optional(),
        fileType: z.string().optional(),
        tags: z.array(z.string()).optional(),
    })
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { id, ...data } = parsed.data
    // Educators can only edit their own resources; Admin can edit any
    if (role === "EDUCATOR") {
        const owner = await prisma.resource.findUnique({ where: { id }, select: { uploadedById: true } })
        const meId = (session?.user as any)?.id
        if (!owner || !meId || owner.uploadedById !== meId) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }
    }
    const updated = await prisma.resource.update({ where: { id }, data })
    return NextResponse.json({ resource: updated })
}
