"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, FileText, Video, ImageIcon, Play, BookOpen, ChevronLeft, Heart, Bookmark, Share2, Users } from "lucide-react"
import { toast } from "sonner"
import { CommentSection } from "@/components/comments/comment-section"

interface Resource {
    id: string
    title: string
    description: string
    category: string
    fileUrl: string
    fileType: string
    fileName?: string
    fileSize?: number
    tags: string[]
    downloads: number
    uploadedAt: string
    status: string
}

export default function ResourceDetailPage() {
    const router = useRouter()
    const params = useParams()
    const [resource, setResource] = useState<Resource | null>(null)
    const [loading, setLoading] = useState(true)
    const [isLiked, setIsLiked] = useState(false)
    const [isBookmarked, setIsBookmarked] = useState(false)
    const [isEnrolled, setIsEnrolled] = useState(false)
    const [modules, setModules] = useState<any[]>([])
    const [activeModuleId, setActiveModuleId] = useState<string | null>(null)
    const [showProgress, setShowProgress] = useState(false)
    const [progressData, setProgressData] = useState<any[]>([])

    useEffect(() => {
        loadResource()
    }, [params.id])

    const loadResource = async () => {
        try {
            setLoading(true)
            const res = await fetch(`/api/resources/${params.id}`)
            if (res.ok) {
                const data = await res.json()
                setResource(data.resource)
                setModules(data.resource.courseModules || [])

                // Set like and bookmark status from API response
                if (data.resource.likes && data.resource.likes.length > 0) {
                    setIsLiked(true)
                }
                if (data.resource.connections && data.resource.connections.some((c: any) => c.type === "bookmark")) {
                    setIsBookmarked(true)
                }
                if (data.resource.enrollments && data.resource.enrollments.length > 0) {
                    setIsEnrolled(true)
                }
            } else {
                toast.error("Resource not found")
                router.push("/resources")
            }
        } catch (error) {
            console.error("Failed to load resource:", error)
            toast.error("Failed to load resource")
        } finally {
            setLoading(false)
        }
    }

    const handleDownload = async () => {
        if (!resource) return
        try {
            // Track download
            await fetch(`/api/resources/${resource.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "download" }),
            })
            // Download file
            window.open(resource.fileUrl, "_blank")
            toast.success("Download started")
        } catch (error) {
            console.error("Download failed:", error)
            toast.error("Failed to download resource")
        }
    }

    const handleEnroll = async () => {
        if (!resource) return
        try {
            const response = await fetch(`/api/resources/${resource.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "enroll" }),
            })
            if (response.status === 401) {
                toast.error("Please sign in to enroll")
                router.push("/login")
                return
            }
            if (!response.ok) {
                const err = await response.json()
                throw new Error(err.error || "Failed to enroll")
            }
            setIsEnrolled(true)
            toast.success("Enrolled successfully!")
        } catch (error) {
            console.error("Enroll failed:", error)
            toast.error("Failed to enroll")
        }
    }

    const handleLike = async () => {
        if (!resource) return
        try {
            const response = await fetch(`/api/resources/${resource.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "like" }),
            })

            if (response.ok) {
                const data = await response.json()
                setIsLiked(data.liked)
                toast.success(data.liked ? "Resource liked!" : "Like removed")
            }
        } catch (error) {
            console.error("Error liking resource:", error)
            toast.error("Failed to like resource")
        }
    }

    const handleBookmark = async () => {
        if (!resource) return
        try {
            const response = await fetch(`/api/resources/${resource.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "connect", connectionType: "bookmark" }),
            })

            if (response.ok) {
                const data = await response.json()
                setIsBookmarked(data.connected)
                toast.success(data.connected ? "Resource bookmarked!" : "Bookmark removed")
            }
        } catch (error) {
            console.error("Error bookmarking resource:", error)
            toast.error("Failed to bookmark resource")
        }
    }

    // Basic progress tracking: mark access and update time spent every 30s
    useEffect(() => {
        let interval: any
        const sendProgress = async (deltaMinutes: number) => {
            try {
                await fetch('/api/resources/progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ resourceId: params.id, timeSpent: Math.max(0, Math.round(deltaMinutes)) })
                })
            } catch { }
        }
        // initial access
        sendProgress(0)
        const started = Date.now()
        interval = setInterval(() => {
            const elapsedMin = (Date.now() - started) / 60000
            sendProgress(elapsedMin)
        }, 30000)
        return () => {
            clearInterval(interval)
            const elapsedMin = (Date.now() - started) / 60000
            sendProgress(elapsedMin)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.id])

    const handleShare = async () => {
        if (!resource) return
        if (navigator.share) {
            try {
                await navigator.share({
                    title: resource.title,
                    text: resource.description,
                    url: window.location.href,
                })
            } catch (error) {
                console.log("Share cancelled or failed")
            }
        } else {
            try {
                await navigator.clipboard.writeText(window.location.href)
                toast.success("Link copied to clipboard!")
            } catch (error) {
                toast.error("Failed to copy link")
            }
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-4xl mx-auto">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
                        <div className="h-64 bg-gray-200 rounded mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                </div>
            </div>
        )
    }

    if (!resource) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-4xl mx-auto text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Resource Not Found</h2>
                    <Button onClick={() => router.push("/resources")}>Back to Resources</Button>
                </div>
            </div>
        )
    }

    const isVideo = resource.fileType?.startsWith("video/")
    const isPDF = resource.fileType?.includes("pdf")
    const isImage = resource.fileType?.startsWith("image/")
    const url = resource.fileUrl || ""
    const isYouTube = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i.test(url)
    const isVimeo = /^(https?:\/\/)?(www\.)?vimeo\.com\//i.test(url)
    const youTubeEmbed = isYouTube ? (() => {
        try {
            // Convert youtu.be/ID or youtube.com/watch?v=ID to embed URL
            const u = new URL(url)
            let id = ""
            if (u.hostname.includes("youtu.be")) {
                id = u.pathname.slice(1)
            } else {
                id = u.searchParams.get("v") || ""
            }
            return id ? `https://www.youtube.com/embed/${id}` : url
        } catch { return url }
    })() : ""
    const vimeoEmbed = isVimeo ? (() => {
        try { const u = new URL(url); const id = u.pathname.split("/").filter(Boolean).pop() || ""; return id ? `https://player.vimeo.com/video/${id}` : url } catch { return url }
    })() : ""

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-4xl mx-auto">
                <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <Badge>{resource.category}</Badge>
                            <Badge variant="outline">{resource.downloads} downloads</Badge>
                        </div>
                        <CardTitle className="text-3xl">{resource.title}</CardTitle>
                        <CardDescription className="text-base">{resource.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        {/* Curriculum / Modules */}
                        {modules && modules.length > 0 && (
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-semibold">Curriculum</h3>
                                </div>
                                <ul className="space-y-2">
                                    {modules.sort((a: any, b: any) => (a.order || 0) - (b.order || 0)).map((m: any) => (
                                        <li key={m.id} className={`flex items-center justify-between p-2 rounded ${activeModuleId === m.id ? 'bg-blue-50' : 'bg-muted/20'}`}>
                                            <div>
                                                <div className="font-medium">{m.title}</div>
                                                {m.duration && <div className="text-xs text-muted-foreground">{m.duration}</div>}
                                            </div>
                                            <div className="flex gap-2">
                                                <Button size="sm" variant={activeModuleId === m.id ? 'default' : 'outline'} onClick={() => { setActiveModuleId(m.id); toast.info('Module selected'); }}>
                                                    Open
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={async () => {
                                                    try {
                                                        await fetch('/api/resources/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ resourceId: resource.id, moduleId: m.id, progress: 100 }) })
                                                        toast.success('Module marked complete')
                                                    } catch { }
                                                }}>Mark Complete</Button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {/* File Preview */}
                        <div className="border rounded-lg overflow-hidden bg-gray-50">
                            {isVideo ? (
                                isYouTube || isVimeo ? (
                                    <div className="w-full aspect-video bg-black">
                                        <iframe
                                            className="w-full h-full"
                                            src={isYouTube ? youTubeEmbed : vimeoEmbed}
                                            title={resource.title}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                            allowFullScreen
                                        />
                                    </div>
                                ) : (
                                    <video controls className="w-full max-h-96" onTimeUpdate={(e) => {
                                        const el = e.currentTarget
                                        if (!el.duration || !resource) return
                                        const percent = Math.min(100, Math.round((el.currentTime / el.duration) * 100))
                                        fetch('/api/resources/progress', {
                                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ resourceId: resource.id, moduleId: activeModuleId || undefined, progress: percent })
                                        }).catch(() => { })
                                    }}>
                                        <source src={resource.fileUrl} type={resource.fileType} />
                                        Your browser does not support the video tag.
                                    </video>
                                )
                            ) : isPDF ? (
                                <div className="h-96 flex items-center justify-center">
                                    <div className="text-center">
                                        <FileText className="h-16 w-16 text-red-600 mx-auto mb-4" />
                                        <p className="text-lg font-medium mb-2">PDF Document</p>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            {resource.fileName} • {resource.fileSize ? `${(resource.fileSize / 1024 / 1024).toFixed(2)} MB` : ""}
                                        </p>
                                        <Button onClick={handleDownload}>
                                            <Download className="h-4 w-4 mr-2" />
                                            Download PDF
                                        </Button>
                                    </div>
                                </div>
                            ) : isImage ? (
                                <img src={resource.fileUrl} alt={resource.title} className="w-full max-h-96 object-contain" />
                            ) : (
                                <div className="h-96 flex items-center justify-center">
                                    <div className="text-center">
                                        <FileText className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                                        <p className="text-lg font-medium mb-2">{resource.fileType?.split("/")[1]?.toUpperCase() || "Document"}</p>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            {resource.fileName} • {resource.fileSize ? `${(resource.fileSize / 1024 / 1024).toFixed(2)} MB` : ""}
                                        </p>
                                        <Button onClick={handleDownload}>
                                            <Download className="h-4 w-4 mr-2" />
                                            Download File
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Tags */}
                        {resource.tags && resource.tags.length > 0 && (
                            <div>
                                <h3 className="font-semibold mb-2">Tags</h3>
                                <div className="flex flex-wrap gap-2">
                                    {resource.tags.map((tag, index) => (
                                        <Badge key={index} variant="secondary">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                {isVideo ? (
                                    <Button className="flex-1" onClick={() => { /* watching handled in player */ }}>
                                        <Play className="h-4 w-4 mr-2" />
                                        Watch Video
                                    </Button>
                                ) : (
                                    <Button className="flex-1" onClick={handleDownload}>
                                        <Download className="h-4 w-4 mr-2" />
                                        Download Resource
                                    </Button>
                                )}
                                <Button variant="outline" onClick={() => router.push("/resources")}>
                                    <BookOpen className="h-4 w-4 mr-2" />
                                    Browse More
                                </Button>
                                <Button variant={isEnrolled ? "secondary" : "default"} onClick={handleEnroll}>
                                    {isEnrolled ? "Enrolled" : "Enroll"}
                                </Button>
                                <Button variant="outline" onClick={async () => {
                                    try {
                                        const res = await fetch(`/api/resources/progress?resourceId=${params.id}`)
                                        if (res.ok) {
                                            const data = await res.json()
                                            setProgressData(data.progress || [])
                                            setShowProgress(true)
                                        } else {
                                            setProgressData([])
                                            setShowProgress(true)
                                        }
                                    } catch {
                                        setProgressData([])
                                        setShowProgress(true)
                                    }
                                }}>
                                    View Progress
                                </Button>
                            </div>

                            {/* Like, Bookmark, Share Actions */}
                            <div className="flex items-center gap-4">
                                <Button
                                    variant="outline"
                                    onClick={handleLike}
                                    className={isLiked ? "text-red-500 border-red-500" : ""}
                                >
                                    <Heart className={`h-4 w-4 mr-2 ${isLiked ? "fill-current" : ""}`} />
                                    {isLiked ? "Liked" : "Like"}
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={handleBookmark}
                                    className={isBookmarked ? "text-blue-500 border-blue-500" : ""}
                                >
                                    <Bookmark className={`h-4 w-4 mr-2 ${isBookmarked ? "fill-current" : ""}`} />
                                    {isBookmarked ? "Bookmarked" : "Bookmark"}
                                </Button>
                                <Button variant="outline" onClick={handleShare}>
                                    <Share2 className="h-4 w-4 mr-2" />
                                    Share
                                </Button>
                            </div>
                        </div>

                        {/* Metadata */}
                        <div className="pt-4 border-t">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-muted-foreground">Uploaded</p>
                                    <p className="font-medium">{new Date(resource.uploadedAt).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">File Type</p>
                                    <p className="font-medium">{resource.fileType || "Unknown"}</p>
                                </div>
                            </div>
                        </div>

                        {showProgress && (
                            <div className="mt-6 border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-semibold">Your Learning Progress</h3>
                                    <Button size="sm" variant="outline" onClick={() => setShowProgress(false)}>Close</Button>
                                </div>
                                {Array.isArray(progressData) && progressData.length > 0 ? (
                                    <div className="space-y-3">
                                        {progressData.map((p: any) => (
                                            <div key={p.id} className="p-2 rounded bg-muted/30">
                                                <div className="flex items-center justify-between">
                                                    <div className="text-sm font-medium">{p.moduleId ? `Module` : `Overall`}</div>
                                                    <div className="text-sm">{Math.round(p.progress || 0)}%</div>
                                                </div>
                                                <div className="h-2 bg-muted rounded mt-2 overflow-hidden">
                                                    <div className="h-2 bg-primary" style={{ width: `${Math.min(100, Math.round(p.progress || 0))}%` }} />
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">Time Spent: {Math.round((p.timeSpent || 0))} min • Last Accessed: {new Date(p.lastAccessed).toLocaleString()}</div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-sm text-muted-foreground">No progress recorded yet. Start watching or reading to track your progress.</div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Comments Section */}
                <div className="mt-8">
                    <CommentSection
                        entityId={resource.id}
                        entityType="resource"
                    />
                </div>
            </div>
        </div>
    )
}
