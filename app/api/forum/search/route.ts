import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const query = searchParams.get("q")
        const category = searchParams.get("category")
        const tags = searchParams.get("tags")
        const author = searchParams.get("author")
        const sortBy = searchParams.get("sortBy") || "createdAt"
        const sortOrder = searchParams.get("sortOrder") || "desc"
        const limit = parseInt(searchParams.get("limit") || "20")
        const offset = parseInt(searchParams.get("offset") || "0")

        if (!query && !category && !tags && !author) {
            return NextResponse.json({ error: "At least one search parameter is required" }, { status: 400 })
        }

        const where: any = {}

        if (query) {
            where.OR = [
                { title: { contains: query, mode: "insensitive" } },
                { content: { contains: query, mode: "insensitive" } },
                { tags: { has: query } }
            ]
        }

        if (category && category !== "all") {
            where.category = category
        }

        if (tags) {
            const tagArray = tags.split(",").map(tag => tag.trim())
            where.tags = { hasSome: tagArray }
        }

        if (author) {
            where.author = {
                name: { contains: author, mode: "insensitive" }
            }
        }

        const [posts, total] = await Promise.all([
            prisma.forumPost.findMany({
                where,
                orderBy: { [sortBy]: sortOrder },
                skip: offset,
                take: limit,
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true
                        }
                    },
                    replies: {
                        select: {
                            id: true
                        }
                    },
                    postLikes: {
                        select: {
                            id: true
                        }
                    }
                }
            }),
            prisma.forumPost.count({ where })
        ])

        const enriched = posts.map(post => ({
            ...post,
            repliesCount: post.replies.length,
            likesCount: post.postLikes.length
        }))

        return NextResponse.json({
            posts: enriched,
            total,
            hasMore: offset + limit < total
        })
    } catch (error) {
        console.error("Error searching forum:", error)
        return NextResponse.json({ error: "Failed to search forum" }, { status: 500 })
    }
}
