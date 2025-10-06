import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
    try {
        const [
            totalPosts,
            totalReplies,
            totalLikes,
            categoryStats,
            recentActivity,
            topPosts,
            topUsers
        ] = await Promise.all([
            // Total posts
            prisma.forumPost.count(),

            // Total replies
            prisma.forumReply.count(),

            // Total likes
            prisma.forumLike.count(),

            // Category statistics
            prisma.forumPost.groupBy({
                by: ['category'],
                _count: { category: true }
            }),

            // Recent activity (last 7 days)
            prisma.forumPost.count({
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                    }
                }
            }),

            // Top posts by likes
            prisma.forumPost.findMany({
                orderBy: { likes: "desc" },
                take: 5,
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            role: true
                        }
                    }
                }
            }),

            // Top users by posts
            prisma.user.findMany({
                select: {
                    id: true,
                    name: true,
                    role: true,
                    _count: {
                        select: {
                            forumPosts: true,
                            forumReplies: true
                        }
                    }
                },
                orderBy: {
                    forumPosts: {
                        _count: "desc"
                    }
                },
                take: 5
            })
        ])

        return NextResponse.json({
            totalPosts,
            totalReplies,
            totalLikes,
            recentActivity,
            categoryStats: categoryStats.map(stat => ({
                category: stat.category,
                count: stat._count.category
            })),
            topPosts: topPosts.map(post => ({
                id: post.id,
                title: post.title,
                likes: post.likes,
                views: post.views,
                author: post.author
            })),
            topUsers: topUsers.map(user => ({
                id: user.id,
                name: user.name,
                role: user.role,
                postsCount: user._count.forumPosts,
                repliesCount: user._count.forumReplies
            }))
        })
    } catch (error) {
        console.error("Error fetching forum stats:", error)
        return NextResponse.json({ error: "Failed to fetch forum stats" }, { status: 500 })
    }
}
