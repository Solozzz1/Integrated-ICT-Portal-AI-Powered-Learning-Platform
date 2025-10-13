import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { resourceId, moduleId, progress, timeSpent } = await request.json()
    if (!resourceId && !moduleId) return NextResponse.json({ error: "resourceId or moduleId required" }, { status: 400 })

    try {
        const data: any = {
            userId: (session.user as any).id,
            progress: typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : undefined,
            // timeSpent handled specially to increment on update
            lastAccessed: new Date(),
        }
        if (resourceId) data.resourceId = resourceId
        if (moduleId) data.moduleId = moduleId

        const existing = await prisma.learningProgress.findFirst({
            where: { userId: (session.user as any).id, resourceId: resourceId ?? undefined, moduleId: moduleId ?? undefined },
        })

        let saved
        if (existing) {
            const updateData: any = { lastAccessed: new Date() }
            if (typeof progress === 'number') updateData.progress = Math.max(0, Math.min(100, progress))
            if (typeof timeSpent === 'number') updateData.timeSpent = { increment: Math.max(0, timeSpent) }
            saved = await prisma.learningProgress.update({ where: { id: existing.id }, data: updateData })
        } else {
            saved = await prisma.learningProgress.create({
                data: {
                    userId: (session.user as any).id,
                    resourceId: resourceId,
                    moduleId: moduleId,
                    progress: typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : 0,
                    timeSpent: typeof timeSpent === 'number' ? Math.max(0, timeSpent) : 0,
                    lastAccessed: new Date(),
                }
            })
        }

        return NextResponse.json({ progress: saved })
    } catch (e) {
        console.error("Failed to update progress", e)
        return NextResponse.json({ error: "Failed to update progress" }, { status: 500 })
    }
}

export async function GET(request: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const url = new URL(request.url)
    const resourceId = url.searchParams.get('resourceId') || undefined
    const moduleId = url.searchParams.get('moduleId') || undefined

    const where: any = { userId: (session.user as any).id }
    if (resourceId) where.resourceId = resourceId
    if (moduleId) where.moduleId = moduleId

    const progress = await prisma.learningProgress.findMany({ where, orderBy: { lastAccessed: 'desc' } })
    return NextResponse.json({ progress })
}


