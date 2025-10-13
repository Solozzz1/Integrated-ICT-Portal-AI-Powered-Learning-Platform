import nodemailer from "nodemailer"

// Email configuration from environment variables
const EMAIL_HOST = process.env.EMAIL_HOST || "smtp.gmail.com"
const EMAIL_PORT = parseInt(process.env.EMAIL_PORT || "587", 10)
const EMAIL_SECURE = process.env.EMAIL_SECURE === "true" // true for 465, false for other ports
const EMAIL_USER = process.env.EMAIL_USER || ""
const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD || ""
const EMAIL_FROM = process.env.EMAIL_FROM || process.env.EMAIL_USER || ""
const APP_NAME = process.env.APP_NAME || "Zimbabwe ICT Portal"
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

// Create reusable transporter
let transporter: nodemailer.Transporter | null = null

function getTransporter() {
    if (!transporter) {
        if (!EMAIL_USER || !EMAIL_PASSWORD) {
            console.warn("Email credentials not configured. Emails will not be sent.")
            return null
        }

        transporter = nodemailer.createTransport({
            host: EMAIL_HOST,
            port: EMAIL_PORT,
            secure: EMAIL_SECURE,
            auth: {
                user: EMAIL_USER,
                pass: EMAIL_PASSWORD,
            },
        })
    }
    return transporter
}

export interface EmailOptions {
    to: string | string[]
    subject: string
    html: string
    text?: string
}

export class EmailService {
    /**
     * Send an email
     */
    static async sendEmail(options: EmailOptions): Promise<boolean> {
        try {
            const transport = getTransporter()
            if (!transport) {
                console.warn("Email transporter not configured")
                return false
            }

            const mailOptions = {
                from: `${APP_NAME} <${EMAIL_FROM}>`,
                to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
                subject: options.subject,
                html: options.html,
                text: options.text || options.html.replace(/<[^>]*>/g, ""), // Strip HTML for text version
            }

            await transport.sendMail(mailOptions)
            console.log(`Email sent to: ${mailOptions.to}`)
            return true
        } catch (error) {
            console.error("Error sending email:", error)
            return false
        }
    }

    /**
     * Send password reset email
     */
    static async sendPasswordResetEmail(email: string, resetToken: string): Promise<boolean> {
        const resetUrl = `${APP_URL}/reset-password?token=${resetToken}`

        const html = `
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
                        <h1>${APP_NAME}</h1>
                        <p>Password Reset Request</p>
                    </div>
                    <div class="content">
                        <h2>Hello,</h2>
                        <p>We received a request to reset your password. Click the button below to create a new password:</p>
                        <a href="${resetUrl}" class="button">Reset Password</a>
                        <p>Or copy and paste this link into your browser:</p>
                        <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>
                        <p><strong>This link will expire in 1 hour.</strong></p>
                        <p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
                    </div>
                    <div class="footer">
                        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `

        return this.sendEmail({
            to: email,
            subject: `Reset Your Password - ${APP_NAME}`,
            html,
        })
    }

    /**
     * Send welcome email
     */
    static async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
        const html = `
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
                        <h1>Welcome to ${APP_NAME}!</h1>
                    </div>
                    <div class="content">
                        <h2>Hello ${name},</h2>
                        <p>Welcome to Zimbabwe's premier digital learning platform! We're excited to have you join our community of learners and innovators.</p>
                        <p><strong>Here's what you can do:</strong></p>
                        <ul>
                            <li>📚 Browse and enroll in courses</li>
                            <li>💡 Submit innovative project ideas</li>
                            <li>📰 Stay updated with the latest ICT news</li>
                            <li>👥 Join study groups and collaborate</li>
                            <li>🎯 Track your learning progress</li>
                        </ul>
                        <a href="${APP_URL}/dashboard" class="button">Get Started</a>
                    </div>
                    <div class="footer">
                        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `

        return this.sendEmail({
            to: email,
            subject: `Welcome to ${APP_NAME}!`,
            html,
        })
    }

    /**
     * Send new resource notification email
     */
    static async sendNewResourceEmail(email: string, name: string, resourceTitle: string, resourceCategory: string): Promise<boolean> {
        const resourceUrl = `${APP_URL}/resources`

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .resource-card { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #667eea; }
                    .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>📚 New Learning Resource Available!</h1>
                    </div>
                    <div class="content">
                        <h2>Hello ${name},</h2>
                        <p>A new learning resource has been added to ${APP_NAME}:</p>
                        <div class="resource-card">
                            <h3>${resourceTitle}</h3>
                            <p><strong>Category:</strong> ${resourceCategory}</p>
                        </div>
                        <p>Start learning today and expand your knowledge!</p>
                        <a href="${resourceUrl}" class="button">View Resource</a>
                    </div>
                    <div class="footer">
                        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
                        <p><a href="${APP_URL}/settings" style="color: #666;">Unsubscribe from notifications</a></p>
                    </div>
                </div>
            </body>
            </html>
        `

        return this.sendEmail({
            to: email,
            subject: `New Resource: ${resourceTitle} - ${APP_NAME}`,
            html,
        })
    }

    /**
     * Send new news article notification email
     */
    static async sendNewNewsEmail(email: string, name: string, newsTitle: string, newsExcerpt: string, newsSlug: string): Promise<boolean> {
        const newsUrl = `${APP_URL}/news/${newsSlug}`

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .news-card { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #667eea; }
                    .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>📰 New Article Published!</h1>
                    </div>
                    <div class="content">
                        <h2>Hello ${name},</h2>
                        <p>A new article has been published on ${APP_NAME}:</p>
                        <div class="news-card">
                            <h3>${newsTitle}</h3>
                            <p>${newsExcerpt}</p>
                        </div>
                        <p>Read the full article to stay informed!</p>
                        <a href="${newsUrl}" class="button">Read Article</a>
                    </div>
                    <div class="footer">
                        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
                        <p><a href="${APP_URL}/settings" style="color: #666;">Unsubscribe from notifications</a></p>
                    </div>
                </div>
            </body>
            </html>
        `

        return this.sendEmail({
            to: email,
            subject: `📰 ${newsTitle} - ${APP_NAME}`,
            html,
        })
    }

    /**
     * Send course enrollment confirmation email
     */
    static async sendEnrollmentEmail(email: string, name: string, courseTitle: string, courseId: string): Promise<boolean> {
        const courseUrl = `${APP_URL}/courses/${courseId}`

        const html = `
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
                        <h1>🎓 Enrollment Confirmed!</h1>
                    </div>
                    <div class="content">
                        <h2>Hello ${name},</h2>
                        <p>You've successfully enrolled in:</p>
                        <h3>${courseTitle}</h3>
                        <p>Start learning at your own pace and track your progress along the way.</p>
                        <a href="${courseUrl}" class="button">Start Learning</a>
                    </div>
                    <div class="footer">
                        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `

        return this.sendEmail({
            to: email,
            subject: `Enrolled: ${courseTitle} - ${APP_NAME}`,
            html,
        })
    }

    /**
     * Broadcast email to all active users
     */
    static async broadcastEmail(subject: string, html: string, userEmails?: string[]): Promise<number> {
        try {
            let emails: string[] = []

            if (userEmails && userEmails.length > 0) {
                emails = userEmails
            } else {
                // Get all active users from database
                const { prisma } = await import("@/lib/prisma")
                const users = await prisma.user.findMany({
                    where: { isActive: true },
                    select: { email: true }
                })
                emails = users.map(u => u.email)
            }

            // Send emails in batches to avoid overwhelming the server
            const batchSize = 50
            let successCount = 0

            for (let i = 0; i < emails.length; i += batchSize) {
                const batch = emails.slice(i, i + batchSize)
                const results = await Promise.allSettled(
                    batch.map(email => this.sendEmail({ to: email, subject, html }))
                )
                successCount += results.filter(r => r.status === "fulfilled" && r.value).length
            }

            return successCount
        } catch (error) {
            console.error("Error broadcasting email:", error)
            return 0
        }
    }
}
