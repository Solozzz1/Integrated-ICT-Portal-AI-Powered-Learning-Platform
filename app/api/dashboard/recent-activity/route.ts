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

        // Get recent learning activities for the user
        const [
            recentProgress,
            recentEnrollments,
            recentForumPosts,
            recentAchievements
        ] = await Promise.all([
            prisma.learningProgress.findMany({
                where: { userId },
                include: {
                    resource: {
                        select: { title: true }
                    }
                },
                orderBy: { lastAccessed: "desc" },
                take: 5
            }),
            prisma.enrollment.findMany({
                where: { userId },
                include: {
                    resource: {
                        select: { title: true }
                    }
                },
                orderBy: { enrolledAt: "desc" },
                take: 5
            }),
            prisma.forumPost.findMany({
                where: { authorId: userId },
                orderBy: { createdAt: "desc" },
                take: 5
            }),
            prisma.userAchievement.findMany({
                where: { userId },
                include: {
                    achievement: {
                        select: { name: true, icon: true }
                    }
                },
                orderBy: { earnedAt: "desc" },
                take: 5
            })
        ])

        // Transform data into activity format
        const activities: any[] = []

        // Add progress activities
        recentProgress.forEach(progress => {
            if (progress.resource) {
                activities.push({
                    id: progress.id,
                    type: "progress",
                    title: `Made progress in ${progress.resource.title}`,
                    time: formatTimeAgo(progress.lastAccessed),
                    data: {
                        progress: progress.progress,
                        resourceId: progress.resourceId
                    }
                })
            }
        })

        // Add enrollment activities
        recentEnrollments.forEach(enrollment => {
            activities.push({
                id: enrollment.id,
                type: enrollment.status === "completed" ? "completed" : "enrolled",
                title: `${enrollment.status === "completed" ? "Completed" : "Enrolled in"} ${enrollment.resource.title}`,
                time: formatTimeAgo(enrollment.status === "completed" ? enrollment.completedAt || enrollment.enrolledAt : enrollment.enrolledAt),
                data: {
                    resourceId: enrollment.resourceId,
                    status: enrollment.status
                }
            })
        })

        // Add forum activities
        recentForumPosts.forEach(post => {
            activities.push({
                id: post.id,
                type: "forum",
                title: `Posted in forum: ${post.title}`,
                time: formatTimeAgo(post.createdAt),
                data: {
                    postId: post.id
                }
            })
        })

        // Add achievement activities
        recentAchievements.forEach(userAchievement => {
            activities.push({
                id: userAchievement.id,
                type: "achievement",
                title: `Earned achievement: ${userAchievement.achievement.name}`,
                time: formatTimeAgo(userAchievement.earnedAt),
                data: {
                    achievementId: userAchievement.achievementId,
                    icon: userAchievement.achievement.icon
                }
            })
        })

        // The times are already relative strings; return latest 10 by original order
        return NextResponse.json(activities.slice(0, 10))
    } catch (error) {
        console.error("Error fetching recent activity:", error)
        return NextResponse.json(
            { error: "Failed to fetch recent activity" },
            { status: 500 }
        )
    }
}

function formatTimeAgo(date: Date | null): string {
    if (!date) return "Unknown"

    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) {
        return `${diffInSeconds} seconds ago`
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
