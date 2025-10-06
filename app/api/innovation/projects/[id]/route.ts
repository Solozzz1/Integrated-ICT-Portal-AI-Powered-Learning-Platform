import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const projectId = params.id

        const project = await prisma.innovationProject.findUnique({
            where: { id: projectId },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                mentor: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                _count: {
                    select: {
                        submissions: true,
                        reviews: true
                    }
                }
            }
        })

        if (!project) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 })
        }

        return NextResponse.json({ project })
    } catch (error) {
        console.error("Error fetching innovation project:", error)
        return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 })
    }
}

export async function PUT(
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

        const projectId = params.id
        const body = await request.json()

        // Check if user owns the project
        const existingProject = await prisma.innovationProject.findUnique({
            where: { id: projectId }
        })

        if (!existingProject) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 })
        }

        if (existingProject.authorId !== user.id) {
            return NextResponse.json({ error: "Unauthorized to edit this project" }, { status: 403 })
        }

        const updatedProject = await prisma.innovationProject.update({
            where: { id: projectId },
            data: {
                ...body,
                updatedAt: new Date(),
                // If status is being changed to submitted, set submittedAt
                ...(body.status === "submitted" && { submittedAt: new Date() })
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                mentor: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                _count: {
                    select: {
                        submissions: true,
                        reviews: true
                    }
                }
            }
        })

        return NextResponse.json({ project: updatedProject })
    } catch (error) {
        console.error("Error updating innovation project:", error)
        return NextResponse.json({ error: "Failed to update project" }, { status: 500 })
    }
}

export async function DELETE(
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

        const projectId = params.id

        // Check if user owns the project
        const existingProject = await prisma.innovationProject.findUnique({
            where: { id: projectId }
        })

        if (!existingProject) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 })
        }

        if (existingProject.authorId !== user.id) {
            return NextResponse.json({ error: "Unauthorized to delete this project" }, { status: 403 })
        }

        await prisma.innovationProject.delete({
            where: { id: projectId }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting innovation project:", error)
        return NextResponse.json({ error: "Failed to delete project" }, { status: 500 })
    }
}