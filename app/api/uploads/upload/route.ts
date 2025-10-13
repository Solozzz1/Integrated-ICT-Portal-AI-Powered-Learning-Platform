import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const formData = await request.formData()
        const file = formData.get("file") as File
        const category = formData.get("category") as string
        const fileName = formData.get("fileName") as string

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 })
        }

        // Validate file type
        const allowedTypes = [
            // Documents
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "text/plain",
            "text/csv",
            // Images
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "image/svg+xml",
            // Videos
            "video/mp4",
            "video/mpeg",
            "video/webm",
            "video/quicktime",
            "video/x-msvideo",
            // Audio
            "audio/mpeg",
            "audio/wav",
            "audio/ogg",
        ]

        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                { error: `File type not allowed: ${file.type}. Allowed types: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV, JPG, PNG, GIF, WEBP, SVG, MP4, MPEG, WEBM, MOV, AVI, MP3, WAV, OGG` },
                { status: 400 }
            )
        }

        // Validate file size (50MB limit for videos, 10MB for others)
        const isVideo = file.type.startsWith('video/')
        const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024 // 50MB for videos, 10MB for others
        if (file.size > maxSize) {
            return NextResponse.json({
                error: `File too large. Maximum size is ${isVideo ? '50MB' : '10MB'}`
            }, { status: 400 })
        }

        // Create uploads directory if it doesn't exist
        const uploadsDir = join(process.cwd(), "public", "uploads")
        if (!existsSync(uploadsDir)) {
            await mkdir(uploadsDir, { recursive: true })
        }

        // Create category subdirectory
        const categoryDir = join(uploadsDir, category || "general")
        if (!existsSync(categoryDir)) {
            await mkdir(categoryDir, { recursive: true })
        }

        // Use provided filename or generate one
        const finalFileName = fileName || `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${file.name.split(".").pop()}`
        const filePath = join(categoryDir, finalFileName)

        // Convert file to buffer and save
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        await writeFile(filePath, buffer)

        // Return the public URL
        const publicUrl = `/uploads/${category || "general"}/${finalFileName}`

        return NextResponse.json({
            success: true,
            fileUrl: publicUrl,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
        })
    } catch (error) {
        console.error("Upload error:", error)
        return NextResponse.json({ error: "Failed to upload file" }, { status: 500 })
    }
}
