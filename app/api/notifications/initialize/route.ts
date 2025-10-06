import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/auth-helpers"
import { NotificationService } from "@/lib/notifications"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(request: Request) {
    try {
        const user = await getAuthenticatedUser(request)
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // Check if user already has notifications
        const existingNotifications = await prisma.userNotification.findFirst({
            where: { userId: user.id }
        })

        if (!existingNotifications) {
            // Create welcome notifications for new users
            await NotificationService.createWelcomeNotifications(user.id)

            // Create some sample notifications to demonstrate the system
            await NotificationService.createSystemNotification(
                user.id,
                "System Update",
                "The Zimbabwe ICT Portal has been updated with new features including enhanced study groups and improved notifications."
            )

            await NotificationService.createAchievementNotification(
                user.id,
                "First Login Achievement",
                "Welcome to the platform! You've earned your first achievement by logging in.",
                { achievement: "First Login" }
            )

            return NextResponse.json({
                success: true,
                message: "Welcome notifications created successfully"
            })
        } else {
            return NextResponse.json({
                success: true,
                message: "User already has notifications"
            })
        }
    } catch (error) {
        console.error("Error initializing notifications:", error)
        return NextResponse.json({ error: "Failed to initialize notifications" }, { status: 500 })
    }
}
