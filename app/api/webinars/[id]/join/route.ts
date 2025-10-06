import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(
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

        // Check if webinar exists
        const webinar = await prisma.zoomMeeting.findUnique({
            where: { id: webinarId },
            include: {
                host: true,
                participants: true
            }
        })

        if (!webinar) {
            return NextResponse.json({ error: "Webinar not found" }, { status: 404 })
        }

        // Check if webinar is still open for registration
        if (webinar.status === "ended" || webinar.status === "cancelled") {
            return NextResponse.json({ error: "Webinar is no longer available" }, { status: 400 })
        }

        // Check if user is already registered
        const existingParticipant = await prisma.webinarParticipant.findUnique({
            where: {
                webinarId_userId: {
                    webinarId,
                    userId: user.id
                }
            }
        })

        if (existingParticipant) {
            return NextResponse.json({ error: "Already registered for this webinar" }, { status: 400 })
        }

        // Check if webinar has reached max participants
        if (webinar.participants.length >= webinar.maxParticipants) {
            return NextResponse.json({ error: "Webinar is full" }, { status: 400 })
        }

        // Register user for webinar
        const participant = await prisma.webinarParticipant.create({
            data: {
                webinarId,
                userId: user.id,
                status: "registered"
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })

        // Create notification for webinar host
        try {
            await NotificationService.createNotification({
                userId: webinar.hostId,
                title: "New Webinar Registration",
                message: `${user.name} has registered for your webinar "${webinar.topic}".`,
                type: "system",
                data: { webinarId, participantId: participant.id, action: "registered" }
            })
        } catch (notificationError) {
            console.error("Error creating notification:", notificationError)
        }

        return NextResponse.json({
            success: true,
            participant,
            message: "Successfully registered for webinar"
        })
    } catch (error) {
        console.error("Error joining webinar:", error)
        return NextResponse.json({ error: "Failed to join webinar" }, { status: 500 })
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

        // Check if user is registered
        const participant = await prisma.webinarParticipant.findUnique({
            where: {
                webinarId_userId: {
                    webinarId,
                    userId: user.id
                }
            }
        })

        if (!participant) {
            return NextResponse.json({ error: "Not registered for this webinar" }, { status: 400 })
        }

        // Remove user from webinar
        await prisma.webinarParticipant.delete({
            where: { id: participant.id }
        })

        return NextResponse.json({
            success: true,
            message: "Successfully left webinar"
        })
    } catch (error) {
        console.error("Error leaving webinar:", error)
        return NextResponse.json({ error: "Failed to leave webinar" }, { status: 500 })
    }
}
