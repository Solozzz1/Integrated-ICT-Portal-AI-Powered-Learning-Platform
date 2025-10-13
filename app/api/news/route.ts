import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

function sanitize(html: string): string {
    let out = html.replace(/<\/(script|style)>/gi, '')
    out = out.replace(/<(script|style)[\s\S]*?>[\s\S]*?<\/(script|style)>/gi, '')
    out = out.replace(/ on[A-Za-z]+\s*=\s*"[^"]*"/g, '')
    out = out.replace(/ on[A-Za-z]+\s*=\s*'[^']*'/g, '')
    out = out.replace(/ on[A-Za-z]+\s*=\s*[^\s>]+/g, '')
    out = out.replace(/javascript:\s*/gi, '')
    return out
}

export async function GET(request: Request) {
    const url = new URL(request.url)
    const pageParam = Number(url.searchParams.get('page') || '1')
    const limitParam = Number(url.searchParams.get('limit') || '12')
    const category = url.searchParams.get('category') || undefined
    const tag = url.searchParams.get('tag') || undefined
    const featured = url.searchParams.get('featured') === 'true' ? true : undefined
    const published = url.searchParams.get('published') === 'true' ? true : undefined
    const search = url.searchParams.get('search') || undefined

    const take = Math.min(Math.max(limitParam, 1), 100)
    const page = Math.max(pageParam, 1)
    const skip = (page - 1) * take

    // Build where clause
    const where: any = {}
    if (category) where.category = category
    if (featured !== undefined) where.featured = featured
    if (published !== undefined) where.isPublished = published
    if (tag) where.tags = { has: tag }
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { content: { contains: search, mode: "insensitive" } },
            { tags: { has: search } }
        ]
    }

    const [total, news] = await Promise.all([
        prisma.newsPost.count({ where }),
        prisma.newsPost.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip,
            take,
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
    ])

    return NextResponse.json({ news, total, page, limit: take })
}

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await request.json()
    const schema = z.object({
        title: z.string()
            .min(3, "Title must be at least 3 characters")
            .max(200, "Title is too long (max 200 characters)"),
        content: z.string()
            .min(10, "Content must be at least 10 characters")
            .max(50000, "Content is too long (max 50,000 characters)"),
        excerpt: z.string()
            .max(500, "Excerpt is too long (max 500 characters)")
            .optional(),
        category: z.string()
            .min(2, "Category must be at least 2 characters")
            .max(50, "Category is too long"),
        tags: z.array(z.string().max(30, "Tag is too long")).max(10, "Maximum 10 tags allowed").optional(),
        imageUrl: z.string().max(500, "URL is too long").optional(), // Now accepts both URLs and file paths
        isPublished: z.boolean().optional(),
        featured: z.boolean().optional(),
        seoTitle: z.string().max(60, "SEO title is too long (max 60 characters)").optional(),
        seoDescription: z.string().max(160, "SEO description is too long (max 160 characters)").optional(),
    })
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }
    const { title, content, excerpt, category, tags = [], imageUrl, isPublished = false, featured = false, seoTitle, seoDescription } = parsed.data
    const author = await prisma.user.findUnique({ where: { email: session.user.email || "" } })
    if (!author) return NextResponse.json({ error: "Author not found" }, { status: 400 })
    const slugBase = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
    let slug = slugBase
    let counter = 1
    while (await prisma.newsPost.findUnique({ where: { slug } })) {
        slug = `${slugBase}-${counter++}`
    }
    const created = await prisma.newsPost.create({
        data: {
            title,
            content: sanitize(content),
            excerpt: excerpt || content.replace(/<[^>]*>/g, '').substring(0, 200) + '...',
            category,
            tags,
            imageUrl,
            isPublished,
            featured,
            seoTitle,
            seoDescription,
            authorId: author.id,
            slug,
            publishedAt: isPublished ? new Date() : null
        },
    })

    // Send email notifications if published immediately
    if (isPublished) {
        try {
            const { NotificationServiceEnhanced } = await import("@/lib/notifications-enhanced")
            await NotificationServiceEnhanced.broadcastNewNews(
                created.title,
                created.excerpt || "",
                created.slug
            )
        } catch (emailError) {
            console.error("Error sending news email notifications:", emailError)
        }
    }

    return NextResponse.json({ news: created })
}

export async function PATCH(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await request.json()
    const schema = z.object({ id: z.string().min(1), action: z.enum(["publish", "archive"]) })
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }
    const { id, action } = parsed.data

    // Get the news post first to get the title
    const newsPost = await prisma.newsPost.findUnique({
        where: { id },
        select: { title: true, isPublished: true }
    })

    if (!newsPost) {
        return NextResponse.json({ error: "News post not found" }, { status: 404 })
    }

    const updated = await prisma.newsPost.update({
        where: { id },
        data: {
            isPublished: action === "publish" ? true : false,
            publishedAt: action === "publish" ? new Date() : null
        },
    })

    // Send notifications when news is published
    if (action === "publish" && !newsPost.isPublished) {
        try {
            await NotificationService.broadcastNewsNotification(newsPost.title, "published", id)

            // Also send email notifications
            try {
                const { NotificationServiceEnhanced } = await import("@/lib/notifications-enhanced")
                const newsWithSlug = await prisma.newsPost.findUnique({
                    where: { id },
                    select: { title: true, excerpt: true, slug: true }
                })
                if (newsWithSlug) {
                    await NotificationServiceEnhanced.broadcastNewNews(
                        newsWithSlug.title,
                        newsWithSlug.excerpt || "",
                        newsWithSlug.slug
                    )
                }
            } catch (emailError) {
                console.error("Error sending news email notifications:", emailError)
            }
        } catch (error) {
            console.error("Error sending news notifications:", error)
            // Don't fail the request if notifications fail
        }
    }

    return NextResponse.json({ news: updated })
}

export async function PUT(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await request.json()
    const schema = z.object({
        id: z.string().min(1),
        title: z.string().min(3).optional(),
        content: z.string().min(1).optional(),
        excerpt: z.string().optional(),
        category: z.string().min(2).optional(),
        tags: z.array(z.string()).optional(),
        imageUrl: z.string().optional(),
        featured: z.boolean().optional(),
        seoTitle: z.string().max(60).optional(),
        seoDescription: z.string().max(160).optional()
    })
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { id, ...data } = parsed.data
    if (data.title) {
        const slugBase = data.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
        let slug = slugBase
        let counter = 1
        while (await prisma.newsPost.findUnique({ where: { slug } })) {
            slug = `${slugBase}-${counter++}`
        }
        ; (data as any).slug = slug
    }
    if (data.content) (data as any).content = sanitize(data.content)
    if (data.excerpt) (data as any).excerpt = data.excerpt
    const updated = await prisma.newsPost.update({ where: { id }, data })
    return NextResponse.json({ news: updated })
}

export async function DELETE(request: Request) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await request.json()
    const parsed = z.object({ id: z.string().min(1) }).safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const { id } = parsed.data
    await prisma.newsPost.delete({ where: { id } })
    return NextResponse.json({ ok: true })
}
