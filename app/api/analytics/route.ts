import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

function parseTimeRange(input?: string) {
    const now = new Date()
    const map: Record<string, number> = {
        "7d": 7,
        "30d": 30,
        "90d": 90,
        "1y": 365,
    }
    const days = map[input || "30d"] ?? 30
    const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
    return { start, end: now, days }
}

function bucketByDay(dates: Date[], start: Date, end: Date) {
    const buckets: Record<string, number> = {}
    const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()))
    const endUtc = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()))
    while (cursor <= endUtc) {
        const key = cursor.toISOString().slice(0, 10)
        buckets[key] = 0
        cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
    for (const d of dates) {
        const key = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString().slice(0, 10)
        if (key in buckets) buckets[key]++
    }
    return Object.entries(buckets).map(([date, count]) => ({ date, count }))
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const timeRange = searchParams.get("timeRange") || undefined
        const { start, end, days } = parseTimeRange(timeRange)

        const session = await getServerSession(authOptions)
        const role = (session?.user as any)?.role

        if (!session?.user || role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        // Get basic counts (within period when applicable)
        const [
            totalUsers,
            activeUsers,
            totalNews,
            publishedNews,
            totalResources,
            totalForumPosts,
            totalForumReplies,
            totalZoomMeetings,
            totalChatMessages,
            totalChatConversations,
            totalInnovationProjects,
            totalStudyGroups,
            totalWebinars
        ] = await Promise.all([
            prisma.user.count(),
            prisma.user.count({ where: { isActive: true } }),
            prisma.newsPost.count(),
            prisma.newsPost.count({ where: { isPublished: true } }),
            prisma.resource.count(),
            prisma.forumPost.count(),
            prisma.forumReply.count(),
            prisma.zoomMeeting.count(),
            prisma.chatMessage.count(),
            prisma.chatConversation.count(),
            prisma.innovationProject.count(),
            prisma.studyGroup.count(),
            prisma.zoomMeeting.count({ where: { status: "scheduled" } })
        ])

        // Some projects may not have a Notification model yet; fail-safe to 0
        let totalNotifications = 0
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const notifCount = await (prisma as any).notification?.count?.()
            totalNotifications = typeof notifCount === 'number' ? notifCount : 0
        } catch { }

        // Get user role distribution
        const usersByRole = await prisma.user.groupBy({
            by: ['role'],
            _count: { role: true }
        })

        // Get most active users (simplified)
        const mostActiveUsers = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                _count: {
                    select: {
                        forumPosts: true,
                        forumReplies: true,
                        resources: true,
                        newsPosts: true,
                        chatConversations: true
                    }
                }
            },
            take: 10
        })

        // Calculate average messages per conversation
        const avgMessagesPerConversation = totalChatConversations > 0
            ? Math.round((totalChatMessages / totalChatConversations) * 100) / 100
            : 0

        // Build time-series growth data within the selected window
        const [userDates, newsDates, resourceDates, forumPostDates, chatMessageDates] = await Promise.all([
            prisma.user.findMany({ where: { createdAt: { gte: start, lte: end } }, select: { createdAt: true } }),
            prisma.newsPost.findMany({ where: { createdAt: { gte: start, lte: end } }, select: { createdAt: true } }),
            prisma.resource.findMany({ where: { uploadedAt: { gte: start, lte: end } }, select: { uploadedAt: true } }),
            prisma.forumPost.findMany({ where: { createdAt: { gte: start, lte: end } }, select: { createdAt: true } }),
            prisma.chatMessage.findMany({ where: { timestamp: { gte: start, lte: end } }, select: { timestamp: true } }),
        ])

        const usersGrowthData = bucketByDay(userDates.map(x => x.createdAt as unknown as Date), start, end)
        const newsGrowthData = bucketByDay(newsDates.map(x => x.createdAt as unknown as Date), start, end)
        const resourcesGrowthData = bucketByDay(resourceDates.map(x => x.uploadedAt as unknown as Date), start, end)
        const forumGrowthData = bucketByDay(forumPostDates.map(x => x.createdAt as unknown as Date), start, end)
        const chatGrowthData = bucketByDay(chatMessageDates.map(x => x.timestamp as unknown as Date), start, end)

        // Compute new users in period and growth vs previous equal period
        const prevStart = new Date(start.getTime() - days * 24 * 60 * 60 * 1000)
        const prevEnd = new Date(start.getTime() - 1)
        const [newThisPeriod, prevPeriodUsers] = await Promise.all([
            prisma.user.count({ where: { createdAt: { gte: start, lte: end } } }),
            prisma.user.count({ where: { createdAt: { gte: prevStart, lte: prevEnd } } })
        ])
        const growthPercentage = prevPeriodUsers === 0
            ? (newThisPeriod > 0 ? 100 : 0)
            : Math.round(((newThisPeriod - prevPeriodUsers) / prevPeriodUsers) * 100)

        return NextResponse.json({
            // Simple format for admin dashboard
            totalUsers,
            activeUsers,
            totalResources,
            totalPosts: totalForumPosts,
            totalNews,
            publishedNews,
            totalZoomMeetings,
            totalChatMessages,
            totalChatConversations,
            totalInnovationProjects,
            totalStudyGroups,
            totalWebinars,
            totalNotifications,
            // Detailed format for analytics page
            detailed: {
                users: {
                    total: totalUsers,
                    active: activeUsers,
                    newThisMonth: newThisPeriod,
                    growthPercentage,
                    byRole: usersByRole.map(item => ({
                        role: item.role.toLowerCase(),
                        count: item._count.role
                    })),
                    growthData: usersGrowthData
                },
                content: {
                    news: {
                        total: totalNews,
                        published: publishedNews,
                        draft: totalNews - publishedNews
                    },
                    resources: totalResources,
                    forum: {
                        posts: totalForumPosts,
                        replies: totalForumReplies
                    },
                    zoomMeetings: totalZoomMeetings,
                    growthData: {
                        news: newsGrowthData,
                        resources: resourcesGrowthData,
                        forum: forumGrowthData
                    }
                },
                engagement: {
                    chat: {
                        totalMessages: totalChatMessages,
                        totalConversations: totalChatConversations,
                        avgMessagesPerConversation: avgMessagesPerConversation
                    },
                    mostActiveUsers: mostActiveUsers.map(user => ({
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role.toLowerCase(),
                        forumPosts: user._count.forumPosts,
                        forumReplies: user._count.forumReplies,
                        resources: user._count.resources,
                        newsPosts: user._count.newsPosts,
                        chatConversations: user._count.chatConversations,
                        totalActivity: user._count.forumPosts + user._count.forumReplies + user._count.resources + user._count.newsPosts + user._count.chatConversations
                    })),
                    chatEngagementData: chatGrowthData
                },
                period: {
                    start: start.toISOString(),
                    end: end.toISOString()
                }
            }
        })
    } catch (error) {
        console.error("Error fetching analytics:", error)
        return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
    }
}
