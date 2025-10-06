import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { NotificationService } from "@/lib/notifications"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        // Check if user already has notifications (to avoid duplicates)
        const existingNotifications = await prisma.userNotification.findFirst({
            where: { userId: user.id }
        })

        if (!existingNotifications) {
            // Create welcome notifications for new users
            await NotificationService.createWelcomeNotifications(user.id)
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error creating welcome notifications:", error)
        return NextResponse.json({ error: "Failed to create welcome notifications" }, { status: 500 })
    }
}
