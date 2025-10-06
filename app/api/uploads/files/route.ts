import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { readdir, stat } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        const role = (session?.user as any)?.role

        if (!session?.user || (role !== "ADMIN" && role !== "EDUCATOR")) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        const url = new URL(request.url)
        const category = url.searchParams.get("category") || "all"
        const page = parseInt(url.searchParams.get("page") || "1")
        const limit = parseInt(url.searchParams.get("limit") || "20")

        const uploadsDir = join(process.cwd(), "public", "uploads")

        if (!existsSync(uploadsDir)) {
            return NextResponse.json({ files: [], total: 0, page, limit })
        }

        let allFiles: any[] = []

        if (category === "all") {
            // Get all categories
            const categories = await readdir(uploadsDir)
            for (const cat of categories) {
                const catPath = join(uploadsDir, cat)
                const stats = await stat(catPath)
                if (stats.isDirectory()) {
                    const files = await readdir(catPath)
                    for (const file of files) {
                        const filePath = join(catPath, file)
                        const fileStats = await stat(filePath)
                        allFiles.push({
                            name: file,
                            category: cat,
                            size: fileStats.size,
                            modifiedAt: fileStats.mtime,
                            url: `/uploads/${cat}/${file}`
                        })
                    }
                }
            }
        } else {
            // Get files from specific category
            const categoryDir = join(uploadsDir, category)
            if (existsSync(categoryDir)) {
                const files = await readdir(categoryDir)
                for (const file of files) {
                    const filePath = join(categoryDir, file)
                    const fileStats = await stat(filePath)
                    allFiles.push({
                        name: file,
                        category: category,
                        size: fileStats.size,
                        modifiedAt: fileStats.mtime,
                        url: `/uploads/${category}/${file}`
                    })
                }
            }
        }

        // Sort by modification date (newest first)
        allFiles.sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime())

        // Pagination
        const total = allFiles.length
        const skip = (page - 1) * limit
        const paginatedFiles = allFiles.slice(skip, skip + limit)

        return NextResponse.json({
            files: paginatedFiles,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        })
    } catch (error) {
        console.error("Error fetching files:", error)
        return NextResponse.json({ error: "Failed to fetch files" }, { status: 500 })
    }
}

