import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import crypto from "crypto"

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const schema = z.object({
            token: z.string().min(1, "Token is required"),
            password: z.string()
                .min(8, "Password must be at least 8 characters")
                .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
                .regex(/[a-z]/, "Password must contain at least one lowercase letter")
                .regex(/[0-9]/, "Password must contain at least one number"),
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            )
        }

        const { token, password } = parsed.data

        // Hash the token to compare with database
        const hashedToken = crypto.createHash("sha256").update(token).digest("hex")

        // Find the token
        const verificationToken = await prisma.verificationToken.findUnique({
            where: { token: hashedToken }
        })

        if (!verificationToken) {
            return NextResponse.json(
                { error: "Invalid or expired reset token" },
                { status: 400 }
            )
        }

        // Check if token has expired
        if (verificationToken.expires < new Date()) {
            // Delete expired token
            await prisma.verificationToken.delete({
                where: { token: hashedToken }
            })

            return NextResponse.json(
                { error: "Reset token has expired. Please request a new one." },
                { status: 400 }
            )
        }

        // Find user by email (identifier)
        const user = await prisma.user.findUnique({
            where: { email: verificationToken.identifier }
        })

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            )
        }

        // Hash the new password
        const passwordHash = await bcrypt.hash(password, 12)

        // Update user password
        await prisma.user.update({
            where: { id: user.id },
            data: { passwordHash }
        })

        // Delete the used token
        await prisma.verificationToken.delete({
            where: { token: hashedToken }
        })

        return NextResponse.json({
            message: "Password reset successfully. You can now log in with your new password."
        })
    } catch (error) {
        console.error("Error resetting password:", error)
        return NextResponse.json(
            { error: "An error occurred. Please try again later." },
            { status: 500 }
        )
    }
}
