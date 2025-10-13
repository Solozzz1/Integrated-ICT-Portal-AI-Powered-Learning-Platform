import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/comments - Get comments for an entity
export async function GET(request: Request) {
    try {
        const url = new URL(request.url)
        const entityId = url.searchParams.get("entityId")
        const entityType = url.searchParams.get("entityType")
        const limitParam = url.searchParams.get("limit")
        const offsetParam = url.searchParams.get("offset")

        if (!entityId || !entityType) {
            return NextResponse.json(
                { error: "entityId and entityType are required" },
                { status: 400 }
            )
        }

        const take = Math.min(Math.max(parseInt(limitParam || "50", 10) || 50, 1), 100)
        const skip = Math.max(parseInt(offsetParam || "0", 10) || 0, 0)

        const [total, comments] = await Promise.all([
            prisma.comment.count({
                where: {
                    entityId,
                    entityType,
                    parentId: null // Only count top-level comments
                }
            }),
            prisma.comment.findMany({
                where: {
                    entityId,
                    entityType,
                    parentId: null // Only get top-level comments
                },
                orderBy: { createdAt: "desc" },
                take,
                skip,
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
                        orderBy: { createdAt: "asc" },
                        include: {
                            author: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                    role: true
                                }
                            }
                        }
                    }
                }
            })
        ])

        return NextResponse.json({ comments, total })
    } catch (error) {
        console.error("Error fetching comments:", error)
        return NextResponse.json(
            { error: "Failed to fetch comments" },
            { status: 500 }
        )
    }
}

// POST /api/comments - Create a new comment
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email || "" }
        })

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const body = await request.json()
        const schema = z.object({
            content: z.string()
                .min(1, "Comment cannot be empty")
                .max(2000, "Comment is too long (max 2000 characters)"),
            entityId: z.string().min(1, "Entity ID is required"),
            entityType: z.enum(["news", "resource", "innovation"], {
                errorMap: () => ({ message: "Invalid entity type" })
            }),
            parentId: z.string().optional()
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            )
        }

        const { content, entityId, entityType, parentId } = parsed.data

        // Verify parent comment exists if parentId is provided
        if (parentId) {
            const parentComment = await prisma.comment.findUnique({
                where: { id: parentId }
            })

            if (!parentComment) {
                return NextResponse.json(
                    { error: "Parent comment not found" },
                    { status: 404 }
                )
            }

            // Ensure parent belongs to same entity
            if (parentComment.entityId !== entityId || parentComment.entityType !== entityType) {
                return NextResponse.json(
                    { error: "Parent comment does not belong to this entity" },
                    { status: 400 }
                )
            }
        }

        const comment = await prisma.comment.create({
            data: {
                content,
                entityId,
                entityType,
                parentId: parentId || null,
                authorId: user.id
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        })

        return NextResponse.json({ comment }, { status: 201 })
    } catch (error) {
        console.error("Error creating comment:", error)
        return NextResponse.json(
            { error: "Failed to create comment" },
            { status: 500 }
        )
    }
}

// PATCH /api/comments - Update a comment
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email || "" }
        })

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const body = await request.json()
        const schema = z.object({
            id: z.string().min(1, "Comment ID is required"),
            content: z.string()
                .min(1, "Comment cannot be empty")
                .max(2000, "Comment is too long (max 2000 characters)")
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            )
        }

        const { id, content } = parsed.data

        // Find existing comment
        const existingComment = await prisma.comment.findUnique({
            where: { id }
        })

        if (!existingComment) {
            return NextResponse.json(
                { error: "Comment not found" },
                { status: 404 }
            )
        }

        // Check if user is author or admin
        const role = (session.user as any)?.role
        if (existingComment.authorId !== user.id && role !== "ADMIN") {
            return NextResponse.json(
                { error: "You can only edit your own comments" },
                { status: 403 }
            )
        }

        const updatedComment = await prisma.comment.update({
            where: { id },
            data: {
                content,
                isEdited: true
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        })

        return NextResponse.json({ comment: updatedComment })
    } catch (error) {
        console.error("Error updating comment:", error)
        return NextResponse.json(
            { error: "Failed to update comment" },
            { status: 500 }
        )
    }
}

// DELETE /api/comments - Delete a comment
export async function DELETE(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email || "" }
        })

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const body = await request.json()
        const schema = z.object({
            id: z.string().min(1, "Comment ID is required")
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            )
        }

        const { id } = parsed.data

        // Find existing comment
        const existingComment = await prisma.comment.findUnique({
            where: { id }
        })

        if (!existingComment) {
            return NextResponse.json(
                { error: "Comment not found" },
                { status: 404 }
            )
        }

        // Check if user is author or admin
        const role = (session.user as any)?.role
        if (existingComment.authorId !== user.id && role !== "ADMIN") {
            return NextResponse.json(
                { error: "You can only delete your own comments" },
                { status: 403 }
            )
        }

        // Delete comment (will cascade delete replies due to onDelete: Cascade)
        await prisma.comment.delete({
            where: { id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting comment:", error)
        return NextResponse.json(
            { error: "Failed to delete comment" },
            { status: 500 }
        )
    }
}
