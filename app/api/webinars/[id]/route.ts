import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { NotificationService } from "@/lib/notifications"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const webinarId = params.id

        const webinar = await prisma.zoomMeeting.findUnique({
            where: { id: webinarId },
            include: {
                host: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                },
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                }
            }
        })

        if (!webinar) {
            return NextResponse.json({ error: "Webinar not found" }, { status: 404 })
        }

        const formattedWebinar = {
            id: webinar.id,
            topic: webinar.topic,
            description: webinar.description,
            startTime: webinar.scheduledFor.toISOString(),
            duration: webinar.duration,
            maxParticipants: webinar.maxParticipants,
            isRecurring: webinar.isRecurring,
            recurrencePattern: webinar.recurrencePattern,
            status: webinar.status,
            category: webinar.category,
            tags: webinar.tags,
            joinUrl: webinar.joinUrl,
            startUrl: webinar.startUrl,
            zoomMeetingId: webinar.zoomMeetingId,
            host: webinar.host,
            participants: webinar.participants,
            participantCount: webinar.participants.length,
            createdAt: webinar.createdAt.toISOString(),
            updatedAt: webinar.updatedAt.toISOString()
        }

        return NextResponse.json({ webinar: formattedWebinar })
    } catch (error) {
        console.error("Error fetching webinar:", error)
        return NextResponse.json({ error: "Failed to fetch webinar" }, { status: 500 })
    }
}

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const webinarId = params.id
        const body = await request.json()

        // Check if webinar exists and user is the host
        const existingWebinar = await prisma.zoomMeeting.findUnique({
            where: { id: webinarId }
        })

        if (!existingWebinar) {
            return NextResponse.json({ error: "Webinar not found" }, { status: 404 })
        }

        if (existingWebinar.hostId !== user.id && user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized to edit this webinar" }, { status: 403 })
        }

        const schema = z.object({
            topic: z.string().min(3).optional(),
            description: z.string().optional(),
            scheduledFor: z.string().datetime().optional(),
            duration: z.number().int().min(15).max(480).optional(),
            maxParticipants: z.number().int().min(2).max(1000).optional(),
            category: z.enum(["general", "training", "workshop", "meeting"]).optional(),
            tags: z.array(z.string()).optional(),
            status: z.enum(["scheduled", "live", "ended", "cancelled"]).optional(),
            isRecurring: z.boolean().optional(),
            recurrencePattern: z.enum(["daily", "weekly", "monthly"]).optional()
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({
                error: "Validation failed",
                details: parsed.error.flatten()
            }, { status: 400 })
        }

        const data = parsed.data

        const updateData: any = {
            ...data,
            updatedAt: new Date()
        }

        if (data.scheduledFor) {
            updateData.scheduledFor = new Date(data.scheduledFor)
        }

        const updatedWebinar = await prisma.zoomMeeting.update({
            where: { id: webinarId },
            data: updateData,
            include: {
                host: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                },
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                }
            }
        })

        // Notify participants of changes
        try {
            const participants = await prisma.webinarParticipant.findMany({
                where: { webinarId },
                include: { user: true }
            })

            for (const participant of participants) {
                await NotificationService.createNotification({
                    userId: participant.userId,
                    title: "Webinar Updated",
                    message: `The webinar "${updatedWebinar.topic}" has been updated.`,
                    type: "system",
                    data: { webinarId, action: "updated" }
                })
            }
        } catch (notificationError) {
            console.error("Error creating notifications:", notificationError)
        }

        return NextResponse.json({ webinar: updatedWebinar })
    } catch (error) {
        console.error("Error updating webinar:", error)
        return NextResponse.json({ error: "Failed to update webinar" }, { status: 500 })
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const webinarId = params.id

        // Check if webinar exists and user is the host
        const existingWebinar = await prisma.zoomMeeting.findUnique({
            where: { id: webinarId }
        })

        if (!existingWebinar) {
            return NextResponse.json({ error: "Webinar not found" }, { status: 404 })
        }

        if (existingWebinar.hostId !== user.id && user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized to delete this webinar" }, { status: 403 })
        }

        // Notify participants of cancellation
        try {
            const participants = await prisma.webinarParticipant.findMany({
                where: { webinarId },
                include: { user: true }
            })

            for (const participant of participants) {
                await NotificationService.createNotification({
                    userId: participant.userId,
                    title: "Webinar Cancelled",
                    message: `The webinar "${existingWebinar.topic}" has been cancelled.`,
                    type: "system",
                    data: { webinarId, action: "cancelled" }
                })
            }
        } catch (notificationError) {
            console.error("Error creating notifications:", notificationError)
        }

        // Delete webinar (participants will be deleted due to cascade)
        await prisma.zoomMeeting.delete({
            where: { id: webinarId }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting webinar:", error)
        return NextResponse.json({ error: "Failed to delete webinar" }, { status: 500 })
    }
}
