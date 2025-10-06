import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(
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

        // Check if study group exists
        const studyGroup = await prisma.studyGroup.findUnique({
            where: { id: studyGroupId },
            include: {
                members: true
            }
        })

        if (!studyGroup) {
            return NextResponse.json({ error: "Study group not found" }, { status: 404 })
        }

        // Check if user is a member
        const member = studyGroup.members.find(m => m.userId === user.id)
        if (!member) {
            return NextResponse.json({ error: "Not a member of this study group" }, { status: 400 })
        }

        // Prevent owner from leaving if there are other members
        if (member.role === "owner" && studyGroup.members.length > 1) {
            return NextResponse.json({
                error: "Owner cannot leave while there are other members. Transfer ownership or remove all members first."
            }, { status: 400 })
        }

        // If owner is the only member, delete the study group
        if (member.role === "owner" && studyGroup.members.length === 1) {
            await prisma.studyGroup.delete({
                where: { id: studyGroupId }
            })

            return NextResponse.json({
                message: "Study group deleted successfully",
                deleted: true
            })
        }

        // Remove member from study group
        await prisma.studyGroupMember.delete({
            where: { id: member.id }
        })

        // Notify owner
        const owner = studyGroup.members.find(m => m.role === "owner")
        if (owner && owner.userId !== user.id) {
            await prisma.userNotification.create({
                data: {
                    userId: owner.userId,
                    title: "Member Left Study Group",
                    message: `${user.name || user.email} has left your study group "${studyGroup.name}"`,
                    type: "study_group",
                    data: {
                        studyGroupId: studyGroup.id,
                        studyGroupName: studyGroup.name,
                        memberId: user.id,
                        memberName: user.name || user.email
                    }
                }
            })
        }

        return NextResponse.json({
            message: "Successfully left study group",
            deleted: false
        })
    } catch (error) {
        console.error("Error leaving study group:", error)
        return NextResponse.json({ error: "Failed to leave study group" }, { status: 500 })
    }
}
