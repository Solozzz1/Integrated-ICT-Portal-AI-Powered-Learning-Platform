import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { serverConfig } from "@/lib/config"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { z } from "zod"
import { NotificationService } from "@/lib/notifications"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const category = searchParams.get("category")
        const status = searchParams.get("status")
        const hostId = searchParams.get("hostId")
        const upcoming = searchParams.get("upcoming") === "true"

        const where: any = {}

        if (category && category !== "all") {
            where.category = category
        }

        if (status && status !== "all") {
            where.status = status
        }

        if (hostId) {
            where.hostId = hostId
        }

        if (upcoming) {
            where.scheduledFor = {
                gte: new Date()
            }
        }

        // Fetch webinars with explicit select to avoid non-existent columns
        const webinars = await prisma.zoomMeeting.findMany({
            where,
            orderBy: { scheduledFor: "asc" },
            select: {
                id: true,
                topic: true,
                scheduledFor: true,
                joinUrl: true,
                startUrl: true,
                zoomMeetingId: true,
                host: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        })

        // Transform to match expected format (safe on nullable dates)
        const formattedWebinars = webinars.map(webinar => ({
            id: webinar.id,
            topic: webinar.topic,
            startTime: webinar.scheduledFor ? webinar.scheduledFor.toISOString() : null,
            joinUrl: webinar.joinUrl,
            startUrl: webinar.startUrl,
            zoomMeetingId: webinar.zoomMeetingId,
            host: webinar.host
        }))

        return NextResponse.json({ webinars: formattedWebinars })
    } catch (error) {
        console.error("Error fetching webinars:", error)
        return NextResponse.json({ webinars: [] }, { status: 200 })
    }
}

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

        // Only educators and admins can create webinars
        if (user.role !== "EDUCATOR" && user.role !== "ADMIN") {
            return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
        }

        const body = await request.json()
        // Normalize incoming payload (accept startTime alias, coerce types, split tags)
        const normalized = {
            topic: body.topic,
            description: body.description,
            scheduledFor: body.scheduledFor ?? body.startTime,
            duration: typeof body.duration === 'string' ? Number(body.duration) : body.duration,
            maxParticipants: typeof body.maxParticipants === 'string' ? Number(body.maxParticipants) : body.maxParticipants,
            category: body.category ? String(body.category).toLowerCase() : undefined,
            tags: Array.isArray(body.tags)
                ? body.tags
                : (typeof body.tags === 'string' ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : []),
            isRecurring: Boolean(body.isRecurring),
            recurrencePattern: body.recurrencePattern ? String(body.recurrencePattern).toLowerCase() : undefined
        }

        const schema = z.object({
            topic: z.string().min(3, "Topic must be at least 3 characters"),
            // Accept common datetime-local input without timezone and coerce to Date
            scheduledFor: z.coerce.date({ required_error: "scheduledFor is required" }),
            // Fields not in DB schema are ignored at write time
            duration: z.coerce.number().int().min(15).max(480).default(60),
            maxParticipants: z.coerce.number().int().min(2).max(1000).default(100),
            category: z.enum(["general", "training", "workshop", "meeting"]).default("general"),
            tags: z.array(z.string()).default([]),
            isRecurring: z.coerce.boolean().default(false),
            recurrencePattern: z.enum(["daily", "weekly", "monthly"]).optional()
        })

        const parsed = schema.safeParse(normalized)
        if (!parsed.success) {
            return NextResponse.json({
                error: "Validation failed",
                details: parsed.error.flatten(),
                debug: normalized
            }, { status: 400 })
        }

        const data = parsed.data

        const webinar = await prisma.zoomMeeting.create({
            data: {
                topic: data.topic,
                scheduledFor: new Date(data.scheduledFor),
                hostId: user.id,
                // Minimal fields until DB schema is fully migrated
            },
            include: {
                host: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        })

        // Create notification for webinar creation
        try {
            await NotificationService.createNotification({
                userId: user.id,
                title: "Webinar Created",
                message: `Your webinar "${data.topic}" has been created successfully. It's scheduled for ${new Date(data.scheduledFor).toLocaleString()}.`,
                type: "system",
                data: { webinarId: webinar.id, action: "created" }
            })
        } catch (notificationError) {
            console.error("Error creating notification:", notificationError)
        }

        return NextResponse.json({ webinar })
    } catch (error) {
        console.error("Error creating webinar:", error)
        return NextResponse.json({ error: "Failed to create webinar" }, { status: 500 })
    }
}

