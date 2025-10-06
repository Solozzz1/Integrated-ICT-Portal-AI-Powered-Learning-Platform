import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser(request)
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }
        const userId = user.id

        // Get upcoming events from various sources
        const [
            upcomingMeetings,
            upcomingStudyGroups,
            upcomingDeadlines
        ] = await Promise.all([
            // Get upcoming Zoom meetings
            prisma.zoomMeeting.findMany({
                where: {
                    scheduledFor: {
                        gte: new Date()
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
                orderBy: { scheduledFor: "asc" },
                take: 5
            }),

            // Get upcoming study group meetings
            prisma.studyGroupMeeting.findMany({
                where: {
                    scheduledFor: {
                        gte: new Date()
                    },
                    studyGroup: {
                        members: {
                            some: {
                                userId
                            }
                        }
                    }
                },
                include: {
                    studyGroup: {
                        select: {
                            name: true,
                            topic: true
                        }
                    }
                },
                orderBy: { scheduledFor: "asc" },
                take: 5
            }),

            // Get upcoming learning goals deadlines
            prisma.learningGoal.findMany({
                where: {
                    userId,
                    targetDate: {
                        gte: new Date()
                    },
                    status: "active"
                },
                orderBy: { targetDate: "asc" },
                take: 5
            })
        ])

        // Transform to unified event format
        const events: any[] = []

        // Add Zoom meetings
        upcomingMeetings.forEach(meeting => {
            events.push({
                id: `meeting-${meeting.id}`,
                type: "meeting",
                title: meeting.topic,
                description: `Hosted by ${meeting.host.name}`,
                startTime: meeting.scheduledFor,
                duration: 60, // Default duration
                joinUrl: meeting.joinUrl,
                hostName: meeting.host.name,
                category: "webinar"
            })
        })

        // Add study group meetings
        upcomingStudyGroups.forEach(meeting => {
            events.push({
                id: `study-${meeting.id}`,
                type: "study_group",
                title: meeting.title,
                description: meeting.description || `Study group: ${meeting.studyGroup.topic}`,
                startTime: meeting.scheduledFor,
                duration: meeting.duration,
                joinUrl: meeting.zoomUrl,
                groupName: meeting.studyGroup.name,
                category: "study"
            })
        })

        // Add learning goal deadlines
        upcomingDeadlines.forEach(goal => {
            events.push({
                id: `goal-${goal.id}`,
                type: "deadline",
                title: goal.title,
                description: goal.description || `Complete your learning goal`,
                startTime: goal.targetDate,
                duration: null,
                category: goal.category,
                priority: goal.priority
            })
        })

        // Sort by start time
        events.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())

        return NextResponse.json(events.slice(0, 10))
    } catch (error) {
        console.error("Error fetching upcoming events:", error)
        return NextResponse.json(
            { error: "Failed to fetch upcoming events" },
            { status: 500 }
        )
    }
}
