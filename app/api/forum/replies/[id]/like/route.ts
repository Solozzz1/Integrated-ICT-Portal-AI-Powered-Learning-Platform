import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'
export const revalidate = 0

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

        const replyId = params.id

        // Check if reply exists
        const reply = await prisma.forumReply.findUnique({ where: { id: replyId } })
        if (!reply) {
            return NextResponse.json({ error: "Reply not found" }, { status: 404 })
        }

        // Check if user already liked this reply
        const existingLike = await prisma.forumReplyLike.findUnique({
            where: {
                replyId_userId: {
                    replyId,
                    userId: user.id
                }
            }
        })

        if (existingLike) {
            // Unlike the reply
            await prisma.forumReplyLike.delete({
                where: { id: existingLike.id }
            })

            // Decrement like count
            await prisma.forumReply.update({
                where: { id: replyId },
                data: { likes: { decrement: 1 } }
            })

            return NextResponse.json({ liked: false, message: "Reply unliked" })
        } else {
            // Like the reply
            await prisma.forumReplyLike.create({
                data: {
                    replyId,
                    userId: user.id
                }
            })

            // Increment like count
            await prisma.forumReply.update({
                where: { id: replyId },
                data: { likes: { increment: 1 } }
            })

            return NextResponse.json({ liked: true, message: "Reply liked" })
        }
    } catch (error) {
        console.error("Error toggling reply like:", error)
        return NextResponse.json({ error: "Failed to toggle reply like" }, { status: 500 })
    }
}
