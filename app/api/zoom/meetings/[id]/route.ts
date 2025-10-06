import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    const body = await request.json()
    const { scheduledFor, topic } = body as { scheduledFor?: string; topic?: string }
    try {
        const updated = await prisma.zoomMeeting.update({ where: { id: params.id }, data: { scheduledFor: scheduledFor ? new Date(scheduledFor) : undefined, topic } })
        return NextResponse.json({ meeting: updated })
    } catch (e) {
        return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    try {
        await prisma.zoomMeeting.delete({ where: { id: params.id } })
        return NextResponse.json({ ok: true })
    } catch (e) {
        return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
}


