import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET - Get all members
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
        const isMember = await prisma.studyGroupMember.findFirst({
            where: {
                studyGroupId: studyGroupId,
                userId: user.id
            }
        })

        if (!isMember) {
            return NextResponse.json({ error: "Not a member of this study group" }, { status: 403 })
        }

        const members = await prisma.studyGroupMember.findMany({
            where: { studyGroupId: studyGroupId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            },
            orderBy: [
                { role: "asc" },
                { joinedAt: "asc" }
            ]
        })

        return NextResponse.json({ members })
    } catch (error) {
        console.error("Error fetching members:", error)
        return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 })
    }
}

// PATCH - Update member role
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
            return NextResponse.json({ error: "Only the owner can update member roles" }, { status: 403 })
        }

        const body = await request.json()

        const schema = z.object({
            memberId: z.string(),
            role: z.enum(["member", "moderator"])
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({
                error: "Validation failed",
                details: parsed.error.flatten()
            }, { status: 400 })
        }

        const { memberId, role } = parsed.data

        const updatedMember = await prisma.studyGroupMember.update({
            where: { id: memberId },
            data: { role },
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

        // Notify the member
        await prisma.userNotification.create({
            data: {
                userId: updatedMember.userId,
                title: "Role Updated",
                message: `Your role has been updated to ${role} by the group owner`,
                type: "study_group",
                data: {
                    studyGroupId: studyGroupId,
                    newRole: role
                }
            }
        })

        return NextResponse.json({ member: updatedMember })
    } catch (error) {
        console.error("Error updating member role:", error)
        return NextResponse.json({ error: "Failed to update member role" }, { status: 500 })
    }
}

// DELETE - Remove a member
export async function DELETE(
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

        // Check if user is owner or moderator
        const requestingMember = await prisma.studyGroupMember.findFirst({
            where: {
                studyGroupId: studyGroupId,
                userId: user.id,
                role: { in: ["owner", "moderator"] }
            }
        })

        if (!requestingMember) {
            return NextResponse.json({
                error: "Only owners and moderators can remove members"
            }, { status: 403 })
        }

        const url = new URL(request.url)
        const memberId = url.searchParams.get("memberId")

        if (!memberId) {
            return NextResponse.json({ error: "Member ID is required" }, { status: 400 })
        }

        const memberToRemove = await prisma.studyGroupMember.findUnique({
            where: { id: memberId },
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

        if (!memberToRemove) {
            return NextResponse.json({ error: "Member not found" }, { status: 404 })
        }

        // Owner cannot be removed
        if (memberToRemove.role === "owner") {
            return NextResponse.json({ error: "Cannot remove the owner" }, { status: 400 })
        }

        // Only owner can remove moderators
        if (memberToRemove.role === "moderator" && requestingMember.role !== "owner") {
            return NextResponse.json({ error: "Only the owner can remove moderators" }, { status: 403 })
        }

        await prisma.studyGroupMember.delete({
            where: { id: memberId }
        })

        // Notify the removed member
        await prisma.userNotification.create({
            data: {
                userId: memberToRemove.userId,
                title: "Removed from Study Group",
                message: `You have been removed from the study group by ${requestingMember.role === "owner" ? "the owner" : "a moderator"}`,
                type: "study_group",
                data: {
                    studyGroupId: studyGroupId,
                    removedBy: user.id
                }
            }
        })

        return NextResponse.json({ message: "Member removed successfully" })
    } catch (error) {
        console.error("Error removing member:", error)
        return NextResponse.json({ error: "Failed to remove member" }, { status: 500 })
    }
}
