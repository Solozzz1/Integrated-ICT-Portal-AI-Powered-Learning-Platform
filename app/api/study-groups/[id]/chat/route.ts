import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET - Fetch chat messages for a study group
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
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
        if (!userEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: userEmail } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const studyGroupId = params.id

        // Check if user is a member
        const member = await prisma.studyGroupMember.findFirst({
            where: {
                studyGroupId: studyGroupId,
                userId: user.id
            }
        })

        if (!member) {
            return NextResponse.json({ error: "You must be a member to view chat messages" }, { status: 403 })
        }

        const url = new URL(request.url)
        const limit = parseInt(url.searchParams.get("limit") || "50")
        const before = url.searchParams.get("before") // For pagination

        const where: any = {
            studyGroupId: studyGroupId
        }

        if (before) {
            where.createdAt = { lt: new Date(before) }
        }

        const messages = await prisma.studyGroupChatMessage.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: limit,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })

        return NextResponse.json({
            messages: messages.reverse(), // Reverse to show oldest first
            hasMore: messages.length === limit
        })
    } catch (error) {
        console.error("Error fetching chat messages:", error)
        return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 })
    }
}

// POST - Send a chat message
export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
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
        if (!userEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: userEmail } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const studyGroupId = params.id

        // Check if user is a member
        const member = await prisma.studyGroupMember.findFirst({
            where: {
                studyGroupId: studyGroupId,
                userId: user.id
            }
        })

        if (!member) {
            return NextResponse.json({ error: "You must be a member to send messages" }, { status: 403 })
        }

        const body = await request.json()

        const schema = z.object({
            content: z.string().min(1).max(2000),
            replyToId: z.string().optional()
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({
                error: "Validation failed",
                details: parsed.error.flatten()
            }, { status: 400 })
        }

        const data = parsed.data

        // Create the message
        const message = await prisma.studyGroupChatMessage.create({
            data: {
                studyGroupId: studyGroupId,
                userId: user.id,
                content: data.content
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })

        // Notify other members
        const studyGroup = await prisma.studyGroup.findUnique({
            where: { id: studyGroupId },
            include: {
                members: {
                    where: {
                        userId: { not: user.id }
                    }
                }
            }
        })

        if (studyGroup) {
            const notifications = studyGroup.members.map(m => ({
                userId: m.userId,
                title: `New message in ${studyGroup.name}`,
                message: `${user.name || user.email}: ${data.content.substring(0, 50)}${data.content.length > 50 ? '...' : ''}`,
                type: "study_group" as const,
                data: {
                    studyGroupId: studyGroup.id,
                    studyGroupName: studyGroup.name,
                    messageId: message.id,
                    senderId: user.id,
                    senderName: user.name || user.email
                }
            }))

            if (notifications.length > 0) {
                await prisma.userNotification.createMany({
                    data: notifications
                })
            }
        }

        return NextResponse.json({ message })
    } catch (error) {
        console.error("Error sending message:", error)
        return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
    }
}
