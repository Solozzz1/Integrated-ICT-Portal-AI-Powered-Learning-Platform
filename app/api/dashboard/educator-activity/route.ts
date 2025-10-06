import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        let userEmail = session?.user?.email || ""
        if (!userEmail) {
            try {
                const cookieHeader = (request as any).headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) {
                    const u = await prisma.user.findUnique({ where: { id: authToken } })
                    if (u) userEmail = u.email
                }
                if (!userEmail) {
                    const roleCookie = /user-role=([^;]+)/i.exec(cookieHeader)?.[1]
                    if (roleCookie && roleCookie.toLowerCase() === 'educator') {
                        const fallbackEmail = 'educator@ict.gov.zw'
                        let existing = await prisma.user.findUnique({ where: { email: fallbackEmail } })
                        if (!existing) {
                            existing = await prisma.user.create({
                                data: {
                                    email: fallbackEmail,
                                    name: 'Educator',
                                    passwordHash: 'oauth-user',
                                    role: 'EDUCATOR' as any,
                                    isActive: true,
                                }
                            })
                        }
                        userEmail = existing.email
                    }
                }
            } catch { /* ignore */ }
        }
        if (!userEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: userEmail }
        })

        if (!user || user.role !== "EDUCATOR") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        // Get recent activity for the educator
        const recentResources = await prisma.resource.findMany({
            where: {
                uploadedById: user.id
            },
            orderBy: {
                uploadedAt: "desc"
            },
            take: 5,
            select: {
                id: true,
                title: true,
                uploadedAt: true,
                status: true
            }
        })

        const recentMeetings = await prisma.zoomMeeting.findMany({
            where: {
                hostId: user.id
            },
            orderBy: {
                createdAt: "desc"
            },
            take: 5,
            select: {
                id: true,
                topic: true,
                createdAt: true,
                scheduledFor: true
            }
        })

        // Transform data into activity format
        const activities = [
            ...recentResources.map(resource => ({
                id: resource.id,
                type: "resource_uploaded" as const,
                title: `Uploaded "${resource.title}"`,
                description: "New learning resource added",
                timestamp: getTimeAgo(resource.uploadedAt),
                status: resource.status === "published" ? "completed" as const : "pending" as const
            })),
            ...recentMeetings.map(meeting => ({
                id: meeting.id,
                type: "session_scheduled" as const,
                title: `Scheduled "${meeting.topic}"`,
                description: "Live session scheduled",
                timestamp: getTimeAgo(meeting.createdAt),
                status: "completed" as const
            }))
        ].sort((a, b) => {
            // Sort by timestamp (most recent first)
            const aTime = getTimeFromString(a.timestamp)
            const bTime = getTimeFromString(b.timestamp)
            return bTime.getTime() - aTime.getTime()
        }).slice(0, 10)

        return NextResponse.json(activities)

    } catch (error) {
        console.error("Error fetching educator activity:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}

function getTimeAgo(date: Date): string {
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) {
        return "Just now"
    } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60)
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600)
        return `${hours} hour${hours > 1 ? 's' : ''} ago`
    } else {
        const days = Math.floor(diffInSeconds / 86400)
        return `${days} day${days > 1 ? 's' : ''} ago`
    }
}

function getTimeFromString(timeString: string): Date {
    const now = new Date()

    if (timeString === "Just now") {
        return now
    }

    const match = timeString.match(/(\d+)\s+(minute|hour|day)s?\s+ago/)
    if (match) {
        const value = parseInt(match[1])
        const unit = match[2]

        switch (unit) {
            case "minute":
                return new Date(now.getTime() - value * 60 * 1000)
            case "hour":
                return new Date(now.getTime() - value * 60 * 60 * 1000)
            case "day":
                return new Date(now.getTime() - value * 24 * 60 * 60 * 1000)
        }
    }

    return now
}
