import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

export async function GET(request: Request) {
    const url = new URL(request.url)
    const category = url.searchParams.get("category") || undefined
    const status = url.searchParams.get("status") || undefined
    const authorId = url.searchParams.get("authorId") || undefined
    const search = url.searchParams.get("search") || undefined
    const limitParam = url.searchParams.get("limit")
    const offsetParam = url.searchParams.get("offset")
    const take = Math.min(Math.max(parseInt(limitParam || "12", 10) || 12, 1), 100)
    const skip = Math.max(parseInt(offsetParam || "0", 10) || 0, 0)

    const where: any = {}
    if (category) where.category = category
    if (status) where.status = status
    if (authorId) where.authorId = authorId
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
        ]
    }

    const [total, innovations] = await Promise.all([
        prisma.innovationProject.count({ where }),
        prisma.innovationProject.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take,
            skip,
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    }
                },
                mentor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    }
                },
                submissions: true,
                reviews: true,
            },
        }),
    ])
    return NextResponse.json({ innovations, total })
}

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)
    const userEmail = session?.user?.email
    const role = (session?.user as any)?.role

    if (!userEmail) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user from database
    const user = await prisma.user.findUnique({
        where: { email: userEmail }
    })

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const body = await request.json()
    const schema = z.object({
        title: z.string()
            .min(3, "Title must be at least 3 characters")
            .max(200, "Title is too long (max 200 characters)"),
        description: z.string()
            .min(10, "Description must be at least 10 characters")
            .max(5000, "Description is too long (max 5000 characters)"),
        category: z.enum([
            "mobile-app",
            "web-app",
            "iot",
            "ai",
            "blockchain",
            "other"
        ]),
        tags: z.array(z.string().max(30, "Tag is too long")).max(10, "Maximum 10 tags allowed").optional(),
        imageUrl: z.string().max(500, "URL is too long").optional(),
        githubUrl: z.string().url("Invalid GitHub URL").max(500, "URL is too long").optional(),
        demoUrl: z.string().url("Invalid demo URL").max(500, "URL is too long").optional(),
        status: z.enum(["draft", "submitted"]).optional(),
        priority: z.enum(["low", "medium", "high", "critical"]).optional(),
        timeline: z.string().optional(),
        requirements: z.string().optional(),
        deliverables: z.string().optional(),
        teamMembers: z.array(z.string()).optional(),
    })

    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const {
        title,
        description,
        category,
        tags = [],
        imageUrl,
        githubUrl,
        demoUrl,
        status = "draft",
        priority = "medium",
        timeline,
        requirements,
        deliverables,
        teamMembers = [],
    } = parsed.data

    try {
        const created = await prisma.innovationProject.create({
            data: {
                title,
                description,
                category,
                tags,
                imageUrl,
                githubUrl,
                demoUrl,
                status,
                priority,
                timeline,
                requirements,
                deliverables,
                teamMembers,
                authorId: user.id,
                submittedAt: status === "submitted" ? new Date() : null,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    }
                }
            }
        })

        // Notify user
        try {
            await NotificationService.createSystemNotification(
                user.id,
                status === "submitted" ? "Innovation submitted" : "Innovation saved as draft",
                `Your innovation project "${title}" has been ${status === "submitted" ? "submitted for review" : "saved as draft"}.`
            )

            // Notify admins if submitted
            if (status === "submitted") {
                const admins = await prisma.user.findMany({
                    where: { role: "ADMIN", isActive: true }
                })
                for (const admin of admins) {
                    await NotificationService.createSystemNotification(
                        admin.id,
                        "New innovation submitted",
                        `${user.name || user.email} has submitted a new innovation: "${title}"`
                    )
                }
            }
        } catch (notifError) {
            console.error("Error sending notifications:", notifError)
        }

        return NextResponse.json({ innovation: created })
    } catch (error) {
        console.error("Error creating innovation:", error)
        return NextResponse.json({ error: "Failed to create innovation" }, { status: 500 })
    }
}

export async function PUT(request: Request) {
    const session = await getServerSession(authOptions)
    const userEmail = session?.user?.email
    const role = (session?.user as any)?.role

    if (!userEmail) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
        where: { email: userEmail }
    })

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const body = await request.json()
    const schema = z.object({
        id: z.string().min(1),
        title: z.string().min(3).optional(),
        description: z.string().min(10).optional(),
        category: z.enum([
            "mobile-app",
            "web-app",
            "iot",
            "ai",
            "blockchain",
            "other"
        ]).optional(),
        tags: z.array(z.string()).optional(),
        imageUrl: z.string().optional(),
        githubUrl: z.string().optional(),
        demoUrl: z.string().optional(),
        status: z.enum(["draft", "submitted", "under-review", "approved", "rejected", "in-development", "completed"]).optional(),
        priority: z.enum(["low", "medium", "high", "critical"]).optional(),
        timeline: z.string().optional(),
        requirements: z.string().optional(),
        deliverables: z.string().optional(),
        teamMembers: z.array(z.string()).optional(),
        mentorId: z.string().optional(),
    })

    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { id, ...data } = parsed.data

    try {
        // Check permissions
        const existing = await prisma.innovationProject.findUnique({
            where: { id }
        })

        if (!existing) {
            return NextResponse.json({ error: "Innovation not found" }, { status: 404 })
        }

        // Only author or admin can update
        if (existing.authorId !== user.id && role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        // Update timestamps based on status changes
        const updateData: any = { ...data }
        if (data.status === "submitted" && existing.status === "draft") {
            updateData.submittedAt = new Date()
        }
        if (data.status === "approved" && existing.status !== "approved") {
            updateData.approvedAt = new Date()
        }
        if (data.status === "completed" && existing.status !== "completed") {
            updateData.completedAt = new Date()
        }

        const updated = await prisma.innovationProject.update({
            where: { id },
            data: updateData,
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    }
                }
            }
        })

        // Send notifications on status changes
        if (data.status && data.status !== existing.status) {
            try {
                await NotificationService.createSystemNotification(
                    existing.authorId,
                    "Innovation status updated",
                    `Your innovation "${existing.title}" status has been updated to ${data.status}.`
                )
            } catch (notifError) {
                console.error("Error sending notification:", notifError)
            }
        }

        return NextResponse.json({ innovation: updated })
    } catch (error) {
        console.error("Error updating innovation:", error)
        return NextResponse.json({ error: "Failed to update innovation" }, { status: 500 })
    }
}

export async function DELETE(request: Request) {
    const session = await getServerSession(authOptions)
    const userEmail = session?.user?.email
    const role = (session?.user as any)?.role

    if (!userEmail) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
        where: { email: userEmail }
    })

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const body = await request.json()
    const parsed = z.object({ id: z.string().min(1) }).safeParse(body)

    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { id } = parsed.data

    try {
        // Check permissions
        const existing = await prisma.innovationProject.findUnique({
            where: { id }
        })

        if (!existing) {
            return NextResponse.json({ error: "Innovation not found" }, { status: 404 })
        }

        // Only author or admin can delete
        if (existing.authorId !== user.id && role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        await prisma.innovationProject.delete({ where: { id } })

        return NextResponse.json({ ok: true })
    } catch (error) {
        console.error("Error deleting innovation:", error)
        return NextResponse.json({ error: "Failed to delete innovation" }, { status: 500 })
    }
}
