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

        // Get system-wide statistics
        const [
            activeLearners,
            learningResources,
            forumDiscussions,
            completedCourses
        ] = await Promise.all([
            prisma.user.count({
                where: {
                    role: "STUDENT",
                    isActive: true,
                    lastLogin: {
                        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
                    }
                }
            }),
            prisma.resource.count({
                where: {
                    status: "published"
                }
            }),
            prisma.forumPost.count({
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
                    }
                }
            }),
            prisma.enrollment.count({
                where: {
                    status: "completed"
                }
            })
        ])

        // Calculate system uptime (mock calculation for now)
        const systemUptime = 99.8

        const stats = {
            activeLearners,
            learningResources,
            forumDiscussions,
            systemUptime,
            completedCourses,
            totalUsers: await prisma.user.count(),
            totalResources: await prisma.resource.count(),
            totalForumPosts: await prisma.forumPost.count()
        }

        return NextResponse.json(stats)
    } catch (error) {
        console.error("Error fetching dashboard stats:", error)
        return NextResponse.json(
            { error: "Failed to fetch dashboard statistics" },
            { status: 500 }
        )
    }
}
