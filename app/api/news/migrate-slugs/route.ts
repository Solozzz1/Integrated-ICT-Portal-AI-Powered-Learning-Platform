import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

function slugify(title: string) {
    return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}

export async function POST() {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role
    if (!session?.user || role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const all = await prisma.newsPost.findMany({})
    let updated = 0
    for (const n of all) {
        if (!n.slug || n.slug.length === 0) {
            const base = slugify(n.title)
            let slug = base
            let counter = 1
            // ensure uniqueness
            while (await prisma.newsPost.findUnique({ where: { slug } })) {
                slug = `${base}-${counter++}`
            }
            await prisma.newsPost.update({ where: { id: n.id }, data: { slug } })
            updated++
        }
    }
    return NextResponse.json({ updated })
}


