import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
    try {
        const session = await getServerSession(authOptions)
        const role = (session?.user as any)?.role

        if (!session?.user || role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        // Get recent user activities
        const recentUsers = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                lastLogin: true
            },
            orderBy: { createdAt: "desc" },
            take: 5
        })

        // Get recent forum posts
        const recentPosts = await prisma.forumPost.findMany({
            select: {
                id: true,
                title: true,
                createdAt: true,
                author: {
                    select: {
                        name: true
                    }
                }
            },
            orderBy: { createdAt: "desc" },
            take: 5
        })

        // Get recent news posts
        const recentNews = await prisma.newsPost.findMany({
            select: {
                id: true,
                title: true,
                createdAt: true,
                author: {
                    select: {
                        name: true
                    }
                }
            },
            orderBy: { createdAt: "desc" },
            take: 5
        })

        // Get recent resources
        const recentResources = await prisma.resource.findMany({
            select: {
                id: true,
                title: true,
                uploadedAt: true,
                uploadedBy: {
                    select: {
                        name: true
                    }
                }
            },
            orderBy: { uploadedAt: "desc" },
            take: 5
        })

        // Combine and format activities
        const activities = [
            ...recentUsers.map(user => ({
                id: `user-${user.id}`,
                type: "user" as const,
                action: "New user registered",
                user: user.name,
                timestamp: user.createdAt.toISOString(),
                status: "success" as const
            })),
            ...recentPosts.map(post => ({
                id: `post-${post.id}`,
                type: "content" as const,
                action: `Posted: "${post.title}"`,
                user: post.author.name,
                timestamp: post.createdAt.toISOString(),
                status: "success" as const
            })),
            ...recentNews.map(news => ({
                id: `news-${news.id}`,
                type: "content" as const,
                action: `Published news: "${news.title}"`,
                user: news.author.name,
                timestamp: news.createdAt.toISOString(),
                status: "success" as const
            })),
            ...recentResources.map(resource => ({
                id: `resource-${resource.id}`,
                type: "content" as const,
                action: `Added resource: "${resource.title}"`,
                user: resource.uploadedBy.name,
                timestamp: resource.uploadedAt.toISOString(),
                status: "success" as const
            }))
        ]

        // Sort by timestamp and take the most recent 20
        const sortedActivities = activities
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 20)

        return NextResponse.json({ activities: sortedActivities })
    } catch (error) {
        console.error("Error fetching recent activity:", error)
        return NextResponse.json({ error: "Failed to fetch recent activity" }, { status: 500 })
    }
}

