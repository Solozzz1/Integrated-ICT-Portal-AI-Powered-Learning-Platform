import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const userId = (session.user as any).id
        const notificationId = params.id

        // Update notification as read
        const updatedNotification = await prisma.userNotification.updateMany({
            where: {
                id: notificationId,
                userId: userId
            },
            data: {
                isRead: true
            }
        })

        if (updatedNotification.count === 0) {
            return NextResponse.json({ error: "Notification not found" }, { status: 404 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error marking notification as read:", error)
        return NextResponse.json(
            { error: "Failed to mark notification as read" },
            { status: 500 }
        )
    }
}
