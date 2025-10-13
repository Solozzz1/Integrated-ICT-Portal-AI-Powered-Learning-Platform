import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { EmailService } from "@/lib/email"

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { to, testType = "welcome" } = await request.json()
        const testEmail = to || session.user.email

        let success = false
        let message = ""

        switch (testType) {
            case "welcome":
                success = await EmailService.sendWelcomeEmail(testEmail, session.user.name || "Test User")
                message = success ? "Welcome email sent successfully" : "Failed to send welcome email"
                break

            case "password-reset":
                success = await EmailService.sendPasswordResetEmail(testEmail, "test-token-123")
                message = success ? "Password reset email sent successfully" : "Failed to send password reset email"
                break

            case "new-resource":
                success = await EmailService.sendNewResourceEmail(
                    testEmail,
                    session.user.name || "Test User",
                    "Test Learning Resource",
                    "Technology"
                )
                message = success ? "New resource notification sent successfully" : "Failed to send new resource notification"
                break

            case "new-news":
                success = await EmailService.sendNewNewsEmail(
                    testEmail,
                    session.user.name || "Test User",
                    "Test News Article",
                    "This is a test news article excerpt.",
                    "test-news-slug"
                )
                message = success ? "New news notification sent successfully" : "Failed to send news notification"
                break

            case "enrollment":
                success = await EmailService.sendEnrollmentEmail(
                    testEmail,
                    session.user.name || "Test User",
                    "Test Course",
                    "test-course-id"
                )
                message = success ? "Enrollment confirmation sent successfully" : "Failed to send enrollment confirmation"
                break

            default:
                return NextResponse.json({ error: "Invalid test type" }, { status: 400 })
        }

        return NextResponse.json({
            success,
            message,
            testEmail,
            testType
        })

    } catch (error) {
        console.error("Email test error:", error)
        return NextResponse.json({
            error: "Email test failed",
            details: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 })
    }
}
