import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET - Get study group settings
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } })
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
            return NextResponse.json({ error: "Not a member of this study group" }, { status: 403 })
        }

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
                }
            }
        })

        if (!studyGroup) {
            return NextResponse.json({ error: "Study group not found" }, { status: 404 })
        }

        return NextResponse.json({
            settings: {
                id: studyGroup.id,
                name: studyGroup.name,
                description: studyGroup.description,
                topic: studyGroup.topic,
                maxMembers: studyGroup.maxMembers,
                isPrivate: studyGroup.isPrivate,
                createdAt: studyGroup.createdAt,
                updatedAt: studyGroup.updatedAt,
                members: studyGroup.members
            },
            canEdit: member.role === "owner"
        })
    } catch (error) {
        console.error("Error fetching settings:", error)
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 })
    }
}

// PATCH - Update study group settings
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const studyGroupId = params.id

        // Check if user is the owner
        const member = await prisma.studyGroupMember.findFirst({
            where: {
                studyGroupId: studyGroupId,
                userId: user.id,
                role: "owner"
            }
        })

        if (!member) {
            return NextResponse.json({ error: "Only the owner can update settings" }, { status: 403 })
        }

        const body = await request.json()

        const schema = z.object({
            name: z.string().min(3).max(100).optional(),
            description: z.string().min(10).max(500).optional(),
            topic: z.string().min(1).max(50).optional(),
            maxMembers: z.number().min(2).max(100).optional(),
            isPrivate: z.boolean().optional()
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({
                error: "Validation failed",
                details: parsed.error.flatten()
            }, { status: 400 })
        }

        const data = parsed.data

        // If reducing maxMembers, check current member count
        if (data.maxMembers) {
            const currentMemberCount = await prisma.studyGroupMember.count({
                where: { studyGroupId: studyGroupId }
            })

            if (data.maxMembers < currentMemberCount) {
                return NextResponse.json({
                    error: `Cannot set max members to ${data.maxMembers} as there are currently ${currentMemberCount} members`
                }, { status: 400 })
            }
        }

        const updatedGroup = await prisma.studyGroup.update({
            where: { id: studyGroupId },
            data: data,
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
                }
            }
        })

        // Notify all members of the changes
        const notifications = updatedGroup.members
            .filter(m => m.userId !== user.id)
            .map(m => ({
                userId: m.userId,
                title: "Study Group Settings Updated",
                message: `The settings for "${updatedGroup.name}" have been updated by the owner`,
                type: "study_group" as const,
                data: {
                    studyGroupId: updatedGroup.id,
                    studyGroupName: updatedGroup.name,
                    updatedBy: user.id,
                    changes: Object.keys(data)
                }
            }))

        if (notifications.length > 0) {
            await prisma.userNotification.createMany({
                data: notifications
            })
        }

        return NextResponse.json({ studyGroup: updatedGroup })
    } catch (error) {
        console.error("Error updating settings:", error)
        return NextResponse.json({ error: "Failed to update settings" }, { status: 500 })
    }
}
