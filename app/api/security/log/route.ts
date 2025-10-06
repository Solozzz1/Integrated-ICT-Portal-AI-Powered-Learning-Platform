import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import * as Sentry from "@sentry/nextjs"

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        const body = await request.json()

        const {
            event,
            data,
            timestamp,
            userAgent,
            url,
        } = body

        // Validate required fields
        if (!event || !timestamp) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            )
        }

        // Log to Sentry with additional context
        Sentry.captureMessage(`Security Event: ${event}`, {
            level: 'warning',
            tags: {
                security: true,
                event_type: event,
                user_authenticated: !!session?.user,
            },
            extra: {
                event,
                data,
                timestamp,
                userAgent,
                url,
                userId: session?.user?.id,
                userEmail: session?.user?.email,
                ip: request.ip || request.headers.get('x-forwarded-for') || 'unknown',
            },
        })

        // Log to console for development
        if (process.env.NODE_ENV === 'development') {
            console.log('Security Event Logged:', {
                event,
                data,
                timestamp,
                userAgent,
                url,
                userId: session?.user?.id,
            })
        }

        // In production, you might want to store these in a database
        // or send to a dedicated security monitoring service

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error logging security event:', error)

        // Don't expose internal errors to the client
        return NextResponse.json(
            { error: "Failed to log security event" },
            { status: 500 }
        )
    }
}
