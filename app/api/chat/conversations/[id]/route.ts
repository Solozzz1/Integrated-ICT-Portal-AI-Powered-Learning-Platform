import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const conversation = await prisma.chatConversation.findFirst({
            where: {
                id: params.id,
                userId: session.user.id
            },
            include: {
                messages: {
                    orderBy: { timestamp: "asc" }
                }
            }
        })

        if (!conversation) {
            return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
        }

        return NextResponse.json({ conversation })
    } catch (error) {
        console.error("Error fetching conversation:", error)
        return NextResponse.json({ error: "Failed to fetch conversation" }, { status: 500 })
    }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        await prisma.chatConversation.delete({
            where: {
                id: params.id,
                userId: session.user.id
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting conversation:", error)
        return NextResponse.json({ error: "Failed to delete conversation" }, { status: 500 })
    }
}
