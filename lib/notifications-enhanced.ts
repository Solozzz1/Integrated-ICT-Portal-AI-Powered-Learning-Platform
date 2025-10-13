import { prisma } from "@/lib/prisma"
import { EmailService } from "@/lib/email"

export interface CreateNotificationData {
    userId: string
    title: string
    message: string
    type: "course_update" | "achievement" | "forum_reply" | "study_group" | "deadline" | "system" | "innovation" | "news" | "resource"
    actionUrl?: string
    data?: any
    sendEmail?: boolean // Flag to control email sending
}

export class NotificationServiceEnhanced {
    /**
     * Create notification and optionally send email
     */
    static async createNotification(data: CreateNotificationData) {
        try {
            const notification = await prisma.userNotification.create({
                data: {
                    userId: data.userId,
                    title: data.title,
                    message: data.message,
                    type: data.type,
                    data: data.data,
                    isRead: false
                }
            })

            // Send email if requested
            if (data.sendEmail) {
                try {
                    const user = await prisma.user.findUnique({
                        where: { id: data.userId },
                        select: { email: true, name: true }
                    })

                    if (user?.email) {
                        await EmailService.sendEmail({
                            to: user.email,
                            subject: `${data.title} - Zimbabwe ICT Portal`,
                            html: this.generateEmailTemplate(data.title, data.message, user.name || "User", data.actionUrl)
                        })
                    }
                } catch (emailError) {
                    console.error("Error sending notification email:", emailError)
                    // Continue even if email fails
                }
            }

            return notification
        } catch (error) {
            console.error("Error creating notification:", error)
            throw error
        }
    }

    /**
     * Broadcast resource notification to all users with email
     */
    static async broadcastNewResource(resourceTitle: string, resourceCategory: string, resourceId: string) {
        try {
            const users = await prisma.user.findMany({
                where: { isActive: true },
                select: { id: true, email: true, name: true }
            })

            // Create in-app notifications
            const notifications = users.map(user => ({
                userId: user.id,
                title: "New Learning Resource Available",
                message: `A new ${resourceCategory} resource "${resourceTitle}" has been added to the platform.`,
                type: "resource" as const,
                actionUrl: `/resources/${resourceId}`,
                data: { resourceId, resourceTitle, resourceCategory }
            }))

            await Promise.all(notifications.map(n => prisma.userNotification.create({ data: n })))

            // Send emails in batches
            const emailPromises = users.map(user =>
                EmailService.sendNewResourceEmail(user.email, user.name || "User", resourceTitle, resourceCategory)
            )

            await Promise.allSettled(emailPromises)

            return users.length
        } catch (error) {
            console.error("Error broadcasting new resource:", error)
            throw error
        }
    }

    /**
     * Broadcast news notification to all users with email
     */
    static async broadcastNewNews(newsTitle: string, newsExcerpt: string, newsSlug: string) {
        try {
            const users = await prisma.user.findMany({
                where: { isActive: true },
                select: { id: true, email: true, name: true }
            })

            // Create in-app notifications
            const notifications = users.map(user => ({
                userId: user.id,
                title: "New Article Published",
                message: `${newsTitle}: ${newsExcerpt.substring(0, 100)}...`,
                type: "system" as const,
                actionUrl: `/news/${newsSlug}`,
                data: { newsSlug, newsTitle }
            }))

            await Promise.all(notifications.map(n => prisma.userNotification.create({ data: n })))

            // Send emails in batches
            const emailPromises = users.map(user =>
                EmailService.sendNewNewsEmail(user.email, user.name || "User", newsTitle, newsExcerpt, newsSlug)
            )

            await Promise.allSettled(emailPromises)

            return users.length
        } catch (error) {
            console.error("Error broadcasting news:", error)
            throw error
        }
    }

    /**
     * Send course enrollment confirmation with email
     */
    static async sendEnrollmentConfirmation(userId: string, courseTitle: string, courseId: string) {
        try {
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { email: true, name: true }
            })

            if (!user) return

            // Create in-app notification
            await prisma.userNotification.create({
                data: {
                    userId,
                    title: "Enrollment Confirmed",
                    message: `You've successfully enrolled in "${courseTitle}". Start learning today!`,
                    type: "course_update",
                    actionUrl: `/courses/${courseId}`,
                    data: { courseId, courseTitle }
                }
            })

            // Send email
            await EmailService.sendEnrollmentEmail(user.email, user.name || "User", courseTitle, courseId)
        } catch (error) {
            console.error("Error sending enrollment confirmation:", error)
        }
    }

    /**
     * Send welcome email to new user
     */
    static async sendWelcomeNotifications(userId: string) {
        try {
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { email: true, name: true }
            })

            if (!user) return

            // Create in-app welcome notifications
            const welcomeNotifications = [
                {
                    userId,
                    title: "Welcome to Zimbabwe ICT Portal!",
                    message: "You've successfully joined our digital learning community. Start exploring courses and connecting with fellow learners.",
                    type: "system" as const,
                    data: { action: "welcome" }
                },
                {
                    userId,
                    title: "Get Started Guide",
                    message: "Check out our learning resources, join study groups, and explore the innovation lab to begin your journey.",
                    type: "system" as const,
                    data: { action: "guide" }
                }
            ]

            await Promise.all(welcomeNotifications.map(n => prisma.userNotification.create({ data: n })))

            // Send welcome email
            await EmailService.sendWelcomeEmail(user.email, user.name || "User")
        } catch (error) {
            console.error("Error sending welcome notifications:", error)
        }
    }

    private static generateEmailTemplate(title: string, message: string, userName: string, actionUrl?: string): string {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
        const actionButton = actionUrl
            ? `<a href="${appUrl}${actionUrl}" class="button">View Details</a>`
            : ""

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Zimbabwe ICT Portal</h1>
                        <p>${title}</p>
                    </div>
                    <div class="content">
                        <h2>Hello ${userName},</h2>
                        <p>${message}</p>
                        ${actionButton}
                    </div>
                    <div class="footer">
                        <p>&copy; ${new Date().getFullYear()} Zimbabwe ICT Portal. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }
}
