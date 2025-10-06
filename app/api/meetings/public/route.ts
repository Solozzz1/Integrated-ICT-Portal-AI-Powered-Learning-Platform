import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { serverConfig } from "@/lib/config"

export async function GET() {
    try {
        // Get current time to filter meetings
        const now = new Date()

        // Fetch all meetings that are scheduled or currently live
        const meetings = await prisma.zoomMeeting.findMany({
            where: {
                status: {
                    in: ['scheduled', 'live']
                }
            },
            orderBy: { scheduledFor: "asc" },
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

        // Update meeting status based on current time
        const updatedMeetings = await Promise.all(
            meetings.map(async (meeting) => {
                const startTime = meeting.scheduledFor
                const endTime = new Date(startTime.getTime() + meeting.duration * 60000)

                let status = meeting.status

                // Update status based on current time
                if (status === 'scheduled' && now >= startTime && now <= endTime) {
                    status = 'live'
                    // Update in database
                    await prisma.zoomMeeting.update({
                        where: { id: meeting.id },
                        data: { status: 'live' }
                    })
                } else if (status === 'live' && now > endTime) {
                    status = 'ended'
                    // Update in database
                    await prisma.zoomMeeting.update({
                        where: { id: meeting.id },
                        data: { status: 'ended' }
                    })
                }

                return {
                    id: meeting.id,
                    meetingId: meeting.zoomMeetingId || meeting.id,
                    topic: meeting.topic,
                    description: meeting.description || "",
                    startTime: meeting.scheduledFor.toISOString(),
                    duration: meeting.duration,
                    joinUrl: meeting.joinUrl,
                    startUrl: meeting.startUrl,
                    timezone: serverConfig.timezone,
                    host: meeting.host,
                    status: status,
                    category: meeting.category,
                    maxParticipants: meeting.maxParticipants,
                    tags: meeting.tags
                }
            })
        )

        // Filter out ended meetings for public display
        const activeMeetings = updatedMeetings.filter(meeting =>
            meeting.status !== 'ended' && meeting.status !== 'cancelled'
        )

        return NextResponse.json({ meetings: activeMeetings })
    } catch (error) {
        console.error("Error fetching public meetings:", error)
        return NextResponse.json({ meetings: [] }, { status: 200 })
    }
}
