import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const postId = params.id

        // Check if post exists
        const post = await prisma.forumPost.findUnique({ where: { id: postId } })
        if (!post) {
            return NextResponse.json({ error: "Post not found" }, { status: 404 })
        }

        // Check if user already liked this post
        const existingLike = await prisma.forumLike.findUnique({
            where: {
                postId_userId: {
                    postId,
                    userId: user.id
                }
            }
        })

        if (existingLike) {
            // Unlike the post
            await prisma.forumLike.delete({
                where: { id: existingLike.id }
            })

            // Decrement like count
            await prisma.forumPost.update({
                where: { id: postId },
                data: { likes: { decrement: 1 } }
            })

            return NextResponse.json({ liked: false, message: "Post unliked" })
        } else {
            // Like the post
            await prisma.forumLike.create({
                data: {
                    postId,
                    userId: user.id
                }
            })

            // Increment like count
            await prisma.forumPost.update({
                where: { id: postId },
                data: { likes: { increment: 1 } }
            })

            return NextResponse.json({ liked: true, message: "Post liked" })
        }
    } catch (error) {
        console.error("Error toggling like:", error)
        return NextResponse.json({ error: "Failed to toggle like" }, { status: 500 })
    }
}
