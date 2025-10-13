import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

// Force dynamic rendering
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

        const studyGroupId = params.id

        // Check if study group exists
        const studyGroup = await prisma.studyGroup.findUnique({
            where: { id: studyGroupId },
            include: {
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

        // Check if group is full
        if (studyGroup._count.members >= studyGroup.maxMembers) {
            return NextResponse.json({ error: "Study group is full" }, { status: 400 })
        }

        // Check if user is already a member
        const existingMember = await prisma.studyGroupMember.findUnique({
            where: {
                studyGroupId_userId: {
                    studyGroupId,
                    userId: user.id
                }
            }
        })

        if (existingMember) {
            return NextResponse.json({ error: "Already a member of this study group" }, { status: 400 })
        }

        // Add user to study group (idempotent)
        await prisma.studyGroupMember.upsert({
            where: {
                studyGroupId_userId: { studyGroupId, userId: user.id }
            },
            update: {},
            create: { studyGroupId, userId: user.id, role: "member" }
        })

        // Create notification for joining the group
        await NotificationService.createStudyGroupNotification(
            user.id,
            studyGroup.name,
            "joined",
            studyGroupId
        )

        return NextResponse.json({ success: true })
    } catch (error: any) {
        // Handle race condition duplicate joins gracefully
        if (error?.code === 'P2002') {
            return NextResponse.json({ success: true })
        }
        console.error("Error joining study group:", error)
        return NextResponse.json({ error: "Failed to join study group" }, { status: 500 })
    }
}

export async function DELETE(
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
        const membership = await prisma.studyGroupMember.findUnique({
            where: {
                studyGroupId_userId: {
                    studyGroupId,
                    userId: user.id
                }
            }
        })

        if (!membership) {
            return NextResponse.json({ error: "Not a member of this study group" }, { status: 400 })
        }

        // Check if user is the owner
        if (membership.role === "owner") {
            return NextResponse.json({ error: "Cannot leave as owner. Transfer ownership first." }, { status: 400 })
        }

        // Remove user from study group
        await prisma.studyGroupMember.delete({
            where: {
                studyGroupId_userId: {
                    studyGroupId,
                    userId: user.id
                }
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error leaving study group:", error)
        return NextResponse.json({ error: "Failed to leave study group" }, { status: 500 })
    }
}
