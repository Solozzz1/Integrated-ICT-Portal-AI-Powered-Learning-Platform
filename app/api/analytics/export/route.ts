import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'
export const revalidate = 0

function parseTimeRange(input?: string) {
    const now = new Date()
    const map: Record<string, number> = { "7d": 7, "30d": 30, "90d": 90, "1y": 365 }
    const days = map[input || "30d"] ?? 30
    const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
    return { start, end: now }
}

function toCsv(rows: Array<Record<string, unknown>>): string {
    if (rows.length === 0) return ""
    const headers = Object.keys(rows[0])
    const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = [headers.map(escape).join(","), ...rows.map(r => headers.map(h => escape((r as any)[h])).join(","))]
    return lines.join("\n")
}

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        const role = (session?.user as any)?.role
        if (!session?.user || role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        const { searchParams } = new URL(request.url)
        const timeRange = searchParams.get("timeRange") || undefined
        const report = (searchParams.get("report") || "overview").toLowerCase()
        const { start, end } = parseTimeRange(timeRange)

        let rows: Array<Record<string, unknown>> = []

        if (report === "users") {
            const users = await prisma.user.findMany({
                where: { createdAt: { gte: start, lte: end } },
                select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true, lastLogin: true }
            })
            rows = users.map(u => ({ ...u, role: String(u.role).toLowerCase() }))
        } else if (report === "content") {
            const [news, resources, posts] = await Promise.all([
                prisma.newsPost.findMany({ where: { createdAt: { gte: start, lte: end } }, select: { id: true, title: true, category: true, isPublished: true, createdAt: true } }),
                prisma.resource.findMany({ where: { uploadedAt: { gte: start, lte: end } }, select: { id: true, title: true, category: true, status: true, uploadedAt: true } }),
                prisma.forumPost.findMany({ where: { createdAt: { gte: start, lte: end } }, select: { id: true, title: true, createdAt: true } }),
            ])
            rows = [
                ...news.map(n => ({ type: 'news', ...n })),
                ...resources.map(r => ({ type: 'resource', ...r })),
                ...posts.map(p => ({ type: 'forumPost', ...p })),
            ]
        } else if (report === "engagement") {
            const msgs = await prisma.chatMessage.findMany({ where: { timestamp: { gte: start, lte: end } }, select: { id: true, conversationId: true, timestamp: true } })
            rows = msgs
        } else {
            // overview
            const [totalUsers, totalNews, totalResources, totalPosts] = await Promise.all([
                prisma.user.count(),
                prisma.newsPost.count(),
                prisma.resource.count(),
                prisma.forumPost.count(),
            ])
            rows = [{ metric: 'totalUsers', value: totalUsers }, { metric: 'totalNews', value: totalNews }, { metric: 'totalResources', value: totalResources }, { metric: 'totalForumPosts', value: totalPosts }]
        }

        const csv = toCsv(rows)
        return new NextResponse(csv, {
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename=analytics-${report}.csv`
            }
        })
    } catch (error) {
        console.error('Export error', error)
        return NextResponse.json({ error: 'Failed to export report' }, { status: 500 })
    }
}


