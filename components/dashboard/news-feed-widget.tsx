"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Newspaper, Calendar, Eye, TrendingUp, ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation"

interface NewsItem {
    id: string
    slug: string
    title: string
    excerpt?: string
    category: string
    publishedAt: string
    viewCount: number
    featured: boolean
    imageUrl?: string
}

interface NewsFeedWidgetProps {
    limit?: number
    showFeatured?: boolean
    category?: string
}

export function NewsFeedWidget({ limit = 5, showFeatured = false, category }: NewsFeedWidgetProps) {
    const [news, setNews] = useState<NewsItem[]>([])
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    useEffect(() => {
        loadNews()
    }, [limit, showFeatured, category])

    const loadNews = async () => {
        try {
            setLoading(true)
            const params = new URLSearchParams({
                limit: limit.toString(),
                published: "true"
            })

            if (showFeatured) {
                params.append("featured", "true")
            }

            if (category) {
                params.append("category", category)
            }

            const res = await fetch(`/api/news?${params}`)

            if (res.ok) {
                const data = await res.json()
                const mapped: NewsItem[] = (data.news || []).map((n: any) => ({
                    id: n.id,
                    slug: n.slug,
                    title: n.title,
                    excerpt: n.excerpt || n.content?.slice(0, 120),
                    category: n.category,
                    publishedAt: n.publishedAt || n.createdAt,
                    viewCount: n.viewCount || 0,
                    featured: !!n.featured,
                    imageUrl: n.imageUrl
                }))
                setNews(mapped)
            }
        } catch (error) {
            console.error("Error loading news:", error)
        } finally {
            setLoading(false)
        }
    }

    const getCategoryColor = (cat: string) => {
        const colors: Record<string, string> = {
            technology: "bg-blue-100 text-blue-800",
            education: "bg-green-100 text-green-800",
            policy: "bg-purple-100 text-purple-800",
            innovation: "bg-orange-100 text-orange-800",
            events: "bg-pink-100 text-pink-800"
        }
        return colors[cat] || "bg-gray-100 text-gray-800"
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

        if (diffDays === 0) return "Today"
        if (diffDays === 1) return "Yesterday"
        if (diffDays < 7) return `${diffDays} days ago`

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        })
    }

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Newspaper className="h-5 w-5" />
                        Latest News
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Newspaper className="h-5 w-5" />
                        <CardTitle>Latest News</CardTitle>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => router.push("/news")}>
                        View All
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
                <CardDescription>
                    Stay updated with the latest ICT news and updates
                </CardDescription>
            </CardHeader>
            <CardContent>
                {news.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <Newspaper className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No news articles available</p>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-4"
                            onClick={() => router.push("/news")}
                        >
                            Browse News
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {news.map((item) => (
                            <div
                                key={item.id}
                                className="group cursor-pointer rounded-lg border p-4 hover:bg-accent transition-colors"
                                onClick={() => router.push(`/news/${item.slug || item.id}`)}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-16 h-16 flex-shrink-0 rounded overflow-hidden bg-gray-100">
                                        <img
                                            src={item.imageUrl || (Number((item.id || '').replace(/\D/g, '')) % 2 === 0 ? '/news01.jpg' : '/news02.jpg')}
                                            alt={item.title}
                                            className="w-full h-full object-cover"
                                            onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/news01.jpg' }}
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start gap-2 mb-1">
                                            <h4 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
                                                {item.title}
                                            </h4>
                                            {item.featured && (
                                                <Badge variant="secondary" className="flex-shrink-0">
                                                    <TrendingUp className="h-3 w-3 mr-1" />
                                                    Featured
                                                </Badge>
                                            )}
                                        </div>
                                        {item.excerpt && (
                                            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                                                {item.excerpt}
                                            </p>
                                        )}
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                            <Badge variant="outline" className={getCategoryColor(item.category)}>
                                                {item.category}
                                            </Badge>
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                {formatDate(item.publishedAt)}
                                            </div>
                                            {item.viewCount > 0 && (
                                                <div className="flex items-center gap-1">
                                                    <Eye className="h-3 w-3" />
                                                    {item.viewCount}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
