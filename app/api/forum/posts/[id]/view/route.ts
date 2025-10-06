import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const postId = params.id

        // Check if post exists
        const post = await prisma.forumPost.findUnique({ where: { id: postId } })
        if (!post) {
            return NextResponse.json({ error: "Post not found" }, { status: 404 })
        }

        // Increment view count
        await prisma.forumPost.update({
            where: { id: postId },
            data: { views: { increment: 1 } }
        })

        return NextResponse.json({ success: true, message: "View recorded" })
    } catch (error) {
        console.error("Error recording view:", error)
        return NextResponse.json({ error: "Failed to record view" }, { status: 500 })
    }
}
