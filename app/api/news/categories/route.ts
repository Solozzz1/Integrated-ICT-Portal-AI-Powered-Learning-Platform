import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
    try {
        // Get all unique categories and tags
        const news = await prisma.newsPost.findMany({
            select: {
                category: true,
                tags: true,
            }
        })

        // Extract unique categories
        const categories = [...new Set(news.map(item => item.category))].filter(Boolean)

        // Extract unique tags
        const allTags = news.flatMap(item => item.tags)
        const tags = [...new Set(allTags)].filter(Boolean)

        return NextResponse.json({
            categories: categories.sort(),
            tags: tags.sort(),
            categoryCounts: categories.map(cat => ({
                category: cat,
                count: news.filter(item => item.category === cat).length
            })),
            tagCounts: tags.map(tag => ({
                tag,
                count: allTags.filter(t => t === tag).length
            }))
        })
    } catch (error) {
        console.error("Error fetching news categories:", error)
        return NextResponse.json({ categories: [], tags: [] }, { status: 200 })
    }
}
