import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        let userEmail = session?.user?.email || ""
        let userId = (session?.user as any)?.id || ""

        if (!userEmail || !userId) {
            try {
                const cookieHeader = request.headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) {
                    const u = await prisma.user.findUnique({ where: { id: authToken } })
                    if (u) {
                        userEmail = u.email
                        userId = u.id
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

        const studyGroup = await prisma.studyGroup.findUnique({
            where: { id: studyGroupId },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                },
                _count: {
                    select: {
                        members: true
                    }
                }
            }
        })

        if (!studyGroup) {
            return NextResponse.json({ error: "Study group not found" }, { status: 404 })
        }

        // Transform the data to include user's join status
        const transformedGroup = {
            id: studyGroup.id,
            name: studyGroup.name,
            description: studyGroup.description,
            topic: studyGroup.topic,
            maxMembers: studyGroup.maxMembers,
            isPrivate: studyGroup.isPrivate,
            createdBy: {
                name: studyGroup.members.find(m => m.role === "owner")?.user.name || "Unknown",
                email: studyGroup.members.find(m => m.role === "owner")?.user.email || ""
            },
            createdAt: studyGroup.createdAt.toISOString(),
            memberCount: studyGroup._count.members,
            isJoined: studyGroup.members.some(m => m.userId === user.id),
            members: studyGroup.members.map(member => ({
                id: member.id,
                user: member.user,
                role: member.role,
                joinedAt: member.joinedAt.toISOString()
            }))
        }

        return NextResponse.json({ studyGroup: transformedGroup })
    } catch (error) {
        console.error("Error fetching study group:", error)
        return NextResponse.json({ error: "Failed to fetch study group" }, { status: 500 })
    }
}
