import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request, { params }: { params: { slug: string } }) {
    try {
        const { slug } = params

        // Try to find by slug first, then by ID as fallback
        let newsPost = await prisma.newsPost.findUnique({
            where: { slug },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })

        // If not found by slug, try by ID (for backward compatibility)
        if (!newsPost) {
            newsPost = await prisma.newsPost.findUnique({
                where: { id: slug },
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                }
            })
        }

        if (!newsPost) {
            return NextResponse.json({ error: "News post not found" }, { status: 404 })
        }

        // Only show published articles to non-admin users
        if (!newsPost.isPublished) {
            return NextResponse.json({ error: "News post not found" }, { status: 404 })
        }

        // Increment view count
        await prisma.newsPost.update({
            where: { id: newsPost.id },
            data: { viewCount: { increment: 1 } }
        })

        // Calculate read time based on content
        const wordCount = newsPost.content.replace(/<[^>]*>/g, '').split(' ').length
        const readTime = Math.max(1, Math.ceil(wordCount / 200)) // 200 words per minute

        const formattedNews = {
            id: newsPost.id,
            title: newsPost.title,
            content: newsPost.content,
            excerpt: newsPost.excerpt,
            category: newsPost.category,
            tags: newsPost.tags,
            featured: newsPost.featured,
            publishedAt: newsPost.publishedAt,
            imageUrl: newsPost.imageUrl,
            viewCount: newsPost.viewCount + 1, // Show incremented count
            author: newsPost.author,
            readTime,
            seoTitle: newsPost.seoTitle,
            seoDescription: newsPost.seoDescription
        }

        return NextResponse.json({ news: formattedNews })
    } catch (error) {
        console.error("Error fetching news post:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
