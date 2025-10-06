import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const search = searchParams.get("search")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    const where: any = {}

    if (category && category !== "all") {
        where.category = category
    }

    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { content: { contains: search, mode: "insensitive" } },
            { tags: { has: search } }
        ]
    }

    const posts = await prisma.forumPost.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        include: {
            replies: {
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true
                        }
                    }
                }
            },
            author: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true
                }
            },
            postLikes: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            }
        }
    })

    // Add counts on response for convenience
    const enriched = posts.map((p) => ({
        ...p,
        repliesCount: p.replies.length,
        likesCount: p.postLikes.length,
        author: p.author,
        isLiked: false // Will be set based on current user
    }))

    return NextResponse.json({ posts: enriched })
}

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const user = await prisma.user.findUnique({ where: { email: session.user.email } })
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 400 })

    const body = await request.json()
    const schema = z.object({
        title: z.string()
            .min(3, "Title must be at least 3 characters")
            .max(200, "Title is too long (max 200 characters)"),
        content: z.string()
            .min(1, "Content is required")
            .max(50000, "Content is too long (max 50,000 characters)"),
        category: z.string()
            .max(50, "Category is too long")
            .optional()
            .default("discussions"),
        tags: z.array(z.string().max(30, "Tag is too long")).max(10, "Maximum 10 tags allowed").optional().default([])
    })
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { title, content, category, tags } = parsed.data

    const created = await prisma.forumPost.create({
        data: {
            title,
            content,
            category,
            tags,
            authorId: user.id
        },
        include: {
            author: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true
                }
            }
        }
    })

    // Create notification for new post
    try {
        await NotificationService.createForumNotification(
            user.id,
            title,
            "created",
            created.id
        )
    } catch (notificationError) {
        console.error("Error creating notification:", notificationError)
        // Don't fail the post creation if notification fails
    }

    return NextResponse.json({ post: created })
}

export async function DELETE(request: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const body = await request.json()
    const parsed = z.object({ id: z.string().min(1) }).safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { id } = parsed.data
    // Only author or admin can delete
    const post = await prisma.forumPost.findUnique({ where: { id } })
    const requester = await prisma.user.findUnique({ where: { email: session.user.email } })
    if (!post || !requester) return NextResponse.json({ error: "Not found" }, { status: 404 })
    // Allow ADMIN or EDUCATOR to moderate; authors can delete own
    if (!(requester.role === "ADMIN" || requester.role === "EDUCATOR") && post.authorId !== requester.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    await prisma.forumReply.deleteMany({ where: { postId: id } })
    await prisma.forumPost.delete({ where: { id } })
    return NextResponse.json({ ok: true })
}

export async function PUT(request: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const body = await request.json()
    const parsed = z.object({ id: z.string().min(1), title: z.string().min(3).optional(), content: z.string().min(1).optional(), isPinned: z.boolean().optional(), isLocked: z.boolean().optional() }).safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { id, ...data } = parsed.data
    const post = await prisma.forumPost.findUnique({ where: { id } })
    const requester = await prisma.user.findUnique({ where: { email: session.user.email } })
    if (!post || !requester) return NextResponse.json({ error: "Not found" }, { status: 404 })
    const wantsModerationOnly = (data.title === undefined && data.content === undefined && (data.isPinned !== undefined || data.isLocked !== undefined))
    const isAdmin = requester.role === "ADMIN"
    const isEducator = requester.role === "EDUCATOR"
    if (wantsModerationOnly) {
        if (!isAdmin && !isEducator) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }
    } else {
        if (!isAdmin && post.authorId !== requester.id) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }
    }
    const updated = await prisma.forumPost.update({ where: { id }, data })
    return NextResponse.json({ post: updated })
}
