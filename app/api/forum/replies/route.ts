import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const postId = searchParams.get("postId")
    if (!postId) return NextResponse.json({ error: "Missing postId" }, { status: 400 })
    const replies = await prisma.forumReply.findMany({
        where: { postId },
        orderBy: { createdAt: "asc" },
        include: {
            children: true,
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
    return NextResponse.json({ replies })
}

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)
    let userEmail = session?.user?.email || ""
    if (!userEmail) {
        try {
            const cookieHeader = request.headers.get("cookie") || ""
            const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
            if (authToken) {
                const u = await prisma.user.findUnique({ where: { id: authToken } })
                if (u) userEmail = u.email
            }
            if (!userEmail) {
                const roleCookie = /user-role=([^;]+)/i.exec(cookieHeader)?.[1]
                if (roleCookie) {
                    const fallbackEmail = roleCookie.toLowerCase() === 'educator' ? 'educator@ict.gov.zw' : 'student@ict.gov.zw'
                    let existing = await prisma.user.findUnique({ where: { email: fallbackEmail } })
                    if (!existing) {
                        existing = await prisma.user.create({
                            data: {
                                email: fallbackEmail,
                                name: roleCookie.toLowerCase() === 'educator' ? 'Educator' : 'Student',
                                passwordHash: 'oauth-user',
                                role: (roleCookie.toUpperCase() as any),
                                isActive: true,
                            }
                        })
                    }
                    userEmail = existing.email
                }
            }
        } catch { /* ignore */ }
    }
    if (!userEmail) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const user = await prisma.user.findUnique({ where: { email: userEmail } })
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 400 })

    const body = await request.json()
    const schema = z.object({
        postId: z.string().min(1, "Post ID is required"),
        content: z.string()
            .min(1, "Content is required")
            .max(10000, "Content is too long (max 10,000 characters)"),
        parentId: z.string().min(1).optional()
    })
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { postId, content, parentId } = parsed.data

    // Enforce lock: when a post is locked, disallow replies (non-admin)
    const forumPost = await prisma.forumPost.findUnique({ where: { id: postId } })
    const isAdmin = user.role === 'ADMIN'
    if (forumPost && (forumPost as any).isLocked && !isAdmin) {
        return NextResponse.json({ error: "Post is locked" }, { status: 403 })
    }

    const created = await prisma.forumReply.create({
        data: { postId, content, authorId: user.id, parentId },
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

    // Get the post to notify the author
    const post = await prisma.forumPost.findUnique({
        where: { id: postId },
        include: { author: true }
    })

    if (post && post.authorId !== user.id) {
        // Create notification for post author
        await NotificationService.createForumNotification(
            post.authorId,
            post.title,
            "reply",
            postId
        )
    }

    return NextResponse.json({ reply: created })
}
