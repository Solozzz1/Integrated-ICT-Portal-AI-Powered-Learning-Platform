import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    const id = params.id
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
    const where = id.length === 24 || id.length === 25 ? { id } : { slug: id }
    const news = await prisma.newsPost.findFirst({ where })
    if (!news) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json({ news })
}


