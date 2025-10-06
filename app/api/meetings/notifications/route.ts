import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // Get user's upcoming meetings (next 24 hours)
        const now = new Date()
        const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)

        const upcomingMeetings = await prisma.zoomMeeting.findMany({
            where: {
                status: 'scheduled',
                scheduledFor: {
                    gte: now,
                    lte: next24Hours
                }
            },
            include: {
                host: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                scheduledFor: 'asc'
            }
        })

        // Get live meetings
        const liveMeetings = await prisma.zoomMeeting.findMany({
            where: {
                status: 'live'
            },
            include: {
                host: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            }
        })

        return NextResponse.json({
            upcomingMeetings: upcomingMeetings.map(meeting => ({
                id: meeting.id,
                topic: meeting.topic,
                startTime: meeting.scheduledFor,
                host: meeting.host,
                joinUrl: meeting.joinUrl
            })),
            liveMeetings: liveMeetings.map(meeting => ({
                id: meeting.id,
                topic: meeting.topic,
                startTime: meeting.scheduledFor,
                host: meeting.host,
                joinUrl: meeting.joinUrl
            }))
        })
    } catch (error) {
        console.error("Error fetching meeting notifications:", error)
        return NextResponse.json({
            upcomingMeetings: [],
            liveMeetings: []
        }, { status: 200 })
    }
}
