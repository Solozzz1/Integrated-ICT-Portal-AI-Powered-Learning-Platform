import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: Request) {
    try {
        const user = await getAuthenticatedUser(request)
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const url = new URL(request.url)
        const limit = parseInt(url.searchParams.get("limit") || "6")
        const category = url.searchParams.get("category") || undefined
        const difficulty = url.searchParams.get("difficulty") || undefined
        const type = url.searchParams.get("type") || "recommended"

        // Build base filter (published resources only)
        const where: any = {
            status: "published"
        }

        if (category && category !== "all") {
            where.category = category
        }

        if (difficulty && difficulty !== "all") {
            where.difficulty = difficulty
        }

        // Get user's completed resources for filtering
        const completedProgress = await prisma.learningProgress.findMany({
            where: { userId: user.id, progress: 100 },
            select: { resourceId: true }
        })
        const completedResourceIds = completedProgress.map(p => p.resourceId).filter(Boolean) as string[]
        if (completedResourceIds.length > 0) {
            where.id = { notIn: completedResourceIds }
        }

        let resources: any[] = []

        switch (type) {
            case "trending":
                resources = await prisma.resource.findMany({
                    where,
                    include: {
                        uploadedBy: {
                            select: { id: true, name: true, email: true }
                        },
                        _count: { select: { enrollments: true, reviews: true } }
                    },
                    orderBy: [
                        { downloads: "desc" },
                        { uploadedAt: "desc" },
                    ],
                    take: limit
                })
                break

            case "enrolled":
                const enrolled = await prisma.learningProgress.findMany({
                    where: { userId: user.id, progress: { lt: 100 } },
                    include: {
                        resource: {
                            include: {
                                uploadedBy: { select: { id: true, name: true, email: true } },
                                _count: { select: { enrollments: true, reviews: true } }
                            }
                        }
                    },
                    orderBy: { lastAccessed: "desc" },
                    take: limit
                })
                resources = enrolled.map(e => ({ ...e.resource, userProgress: e.progress }))
                break

            default: // recommended
                resources = await prisma.resource.findMany({
                    where,
                    include: {
                        uploadedBy: {
                            select: { id: true, name: true, email: true }
                        },
                        _count: { select: { enrollments: true, reviews: true } }
                    },
                    orderBy: [
                        { uploadedAt: "desc" },
                        { downloads: "desc" },
                    ],
                    take: limit
                })
                break
        }

        // Enrich with user-specific progress
        const enrichedResources = await Promise.all(
            resources.map(async (resource) => {
                const userProgress = await prisma.learningProgress.findFirst({
                    where: { userId: user.id, resourceId: resource.id }
                })
                return {
                    ...resource,
                    isEnrolled: !!userProgress,
                    progress: userProgress?.progress || 0,
                }
            })
        )

        return NextResponse.json({
            resources: enrichedResources,
            total: enrichedResources.length,
            type,
            userId: user.id
        })

    } catch (error) {
        console.error("Error fetching resource recommendations:", error)
        return NextResponse.json({ error: "Failed to fetch recommendations" }, { status: 500 })
    }
}
