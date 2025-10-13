import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { EmailService } from "@/lib/email"
import crypto from "crypto"

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const schema = z.object({
            email: z.string().email("Invalid email address"),
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            )
        }

        const { email } = parsed.data

        // Find user by email
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() }
        })

        // Always return success to prevent email enumeration
        // Don't reveal if the email exists or not
        if (!user) {
            return NextResponse.json({
                message: "If an account exists with this email, you will receive a password reset link."
            })
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString("hex")
        const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex")

        // Token expires in 1 hour
        const expires = new Date(Date.now() + 60 * 60 * 1000)

        // Delete any existing tokens for this user
        await prisma.verificationToken.deleteMany({
            where: {
                identifier: email.toLowerCase()
            }
        })

        // Create new verification token
        await prisma.verificationToken.create({
            data: {
                identifier: email.toLowerCase(),
                token: hashedToken,
                expires
            }
        })

        // Send password reset email
        try {
            await EmailService.sendPasswordResetEmail(email, resetToken)
        } catch (emailError) {
            console.error("Error sending password reset email:", emailError)
            // Continue even if email fails - token is still created
        }

        return NextResponse.json({
            message: "If an account exists with this email, you will receive a password reset link."
        })
    } catch (error) {
        console.error("Error in forgot password:", error)
        return NextResponse.json(
            { error: "An error occurred. Please try again later." },
            { status: 500 }
        )
    }
}
