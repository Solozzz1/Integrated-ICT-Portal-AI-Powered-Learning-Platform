"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import {
    Calendar,
    Clock,
    Eye,
    User,
    Share2,
    Bookmark,
    Heart,
    MessageSquare,
    ArrowLeft,
    Tag,
    Star
} from "lucide-react"
import { useParams } from "next/navigation"
import { CommentSection } from "@/components/comments/comment-section"

interface NewsArticle {
    id: string
    title: string
    content: string
    excerpt: string
    category: string
    tags: string[]
    featured: boolean
    publishedAt: string
    imageUrl?: string
    viewCount: number
    author: {
        id: string
        name: string
        email: string
    }
    readTime: number
    seoTitle?: string
    seoDescription?: string
}

export default function NewsDetailPage() {
    const { user } = useAuth()
    const router = useRouter()
    const params = useParams()
    const slug = params.slug as string

    const [article, setArticle] = useState<NewsArticle | null>(null)
    const [loading, setLoading] = useState(true)
    const [isBookmarked, setIsBookmarked] = useState(false)
    const [isLiked, setIsLiked] = useState(false)
    const [relatedArticles, setRelatedArticles] = useState<NewsArticle[]>([])

    useEffect(() => {
        if (slug) {
            loadArticle()
        }
    }, [slug])

    const loadArticle = async () => {
        try {
            setLoading(true)
            const response = await fetch(`/api/news/${slug}`)
            if (response.ok) {
                const data = await response.json()
                setArticle(data.news)

                // Load related articles
                if (data.news) {
                    loadRelatedArticles(data.news.category, data.news.id)
                }
            } else {
                toast.error("Article not found")
                router.push("/news")
            }
        } catch (error) {
            console.error("Error loading article:", error)
            toast.error("Failed to load article")
            router.push("/news")
        } finally {
            setLoading(false)
        }
    }

    const loadRelatedArticles = async (category: string, currentId: string) => {
        try {
            const response = await fetch(`/api/news?category=${category}&limit=3&published=true`)
            if (response.ok) {
                const data = await response.json()
                // Filter out current article
                const related = data.news?.filter((article: NewsArticle) => article.id !== currentId) || []
                setRelatedArticles(related.slice(0, 3))
            }
        } catch (error) {
            console.error("Error loading related articles:", error)
        }
    }

    const handleShare = async () => {
        if (navigator.share && article) {
            try {
                await navigator.share({
                    title: article.title,
                    text: article.excerpt,
                    url: window.location.href
                })
            } catch (error) {
                console.log("Share cancelled or failed")
            }
        } else {
            // Fallback to clipboard
            try {
                await navigator.clipboard.writeText(window.location.href)
                toast.success("Link copied to clipboard")
            } catch (error) {
                toast.error("Failed to copy link")
            }
        }
    }

    const handleBookmark = async () => {
        if (!article || !user) return

        try {
            setIsBookmarked(!isBookmarked)
            toast.success(isBookmarked ? "Removed from bookmarks" : "Added to bookmarks")
        } catch (error) {
            console.error("Error bookmarking article:", error)
            toast.error("Failed to bookmark article")
        }
    }

    const handleLike = async () => {
        if (!article || !user) return

        try {
            setIsLiked(!isLiked)
            toast.success(isLiked ? "Removed like" : "Liked article")
        } catch (error) {
            console.error("Error liking article:", error)
            toast.error("Failed to like article")
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const getCategoryColor = (category: string) => {
        const colors: Record<string, string> = {
            'technology': 'bg-blue-100 text-blue-800',
            'education': 'bg-green-100 text-green-800',
            'innovation': 'bg-purple-100 text-purple-800',
            'policy': 'bg-orange-100 text-orange-800',
            'events': 'bg-pink-100 text-pink-800'
        }
        return colors[category] || 'bg-gray-100 text-gray-800'
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background">
                <div className="max-w-4xl mx-auto p-6">
                    <div className="animate-pulse space-y-6">
                        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                        <div className="h-64 bg-gray-200 rounded"></div>
                        <div className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded"></div>
                            <div className="h-4 bg-gray-200 rounded"></div>
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!article) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Article not found</h1>
                    <Button onClick={() => router.push("/news")}>
                        Back to News
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-4xl mx-auto p-6">
                {/* Back Button */}
                <Button
                    variant="ghost"
                    onClick={() => router.push("/news")}
                    className="mb-6"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to News
                </Button>

                {/* Article Header */}
                <article className="space-y-6">
                    <header className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Badge className={getCategoryColor(article.category)}>
                                {article.category}
                            </Badge>
                            {article.featured && (
                                <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                                    <Star className="h-3 w-3 mr-1" />
                                    Featured
                                </Badge>
                            )}
                        </div>

                        <h1 className="text-3xl md:text-4xl font-bold leading-tight">
                            {article.title}
                        </h1>

                        <p className="text-lg text-muted-foreground">
                            {article.excerpt}
                        </p>

                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                                <User className="h-4 w-4" />
                                {article.author.name}
                            </div>
                            <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {formatDate(article.publishedAt)}
                            </div>
                            <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {article.readTime} min read
                            </div>
                            <div className="flex items-center gap-1">
                                <Eye className="h-4 w-4" />
                                {article.viewCount} views
                            </div>
                        </div>
                    </header>

                    {/* Featured Image */}
                    {article.imageUrl && (
                        <div className="aspect-video rounded-lg overflow-hidden">
                            <img
                                src={article.imageUrl}
                                alt={article.title}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    {/* Article Content */}
                    <div
                        className="prose prose-lg max-w-none"
                        dangerouslySetInnerHTML={{ __html: article.content }}
                    />

                    {/* Tags */}
                    {article.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {article.tags.map((tag, index) => (
                                <Badge key={index} variant="outline">
                                    <Tag className="h-3 w-3 mr-1" />
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-6 border-t">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                onClick={handleLike}
                                className={isLiked ? "text-red-500" : ""}
                            >
                                <Heart className={`h-4 w-4 mr-2 ${isLiked ? "fill-current" : ""}`} />
                                Like
                            </Button>
                            <Button variant="ghost">
                                <MessageSquare className="h-4 w-4 mr-2" />
                                Comment
                            </Button>
                            <Button variant="ghost" onClick={handleShare}>
                                <Share2 className="h-4 w-4 mr-2" />
                                Share
                            </Button>
                        </div>
                        <Button
                            variant="ghost"
                            onClick={handleBookmark}
                            className={isBookmarked ? "text-blue-500" : ""}
                        >
                            <Bookmark className={`h-4 w-4 mr-2 ${isBookmarked ? "fill-current" : ""}`} />
                            {isBookmarked ? "Bookmarked" : "Bookmark"}
                        </Button>
                    </div>
                </article>

                {/* Comments Section */}
                <div className="mt-12">
                    <CommentSection
                        entityId={article.id}
                        entityType="news"
                    />
                </div>

                {/* Related Articles */}
                {relatedArticles.length > 0 && (
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
                        <div className="grid gap-6 md:grid-cols-3">
                            {relatedArticles.map((relatedArticle) => (
                                <Card key={relatedArticle.id} className="hover:shadow-md transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Badge className={getCategoryColor(relatedArticle.category)}>
                                                {relatedArticle.category}
                                            </Badge>
                                            {relatedArticle.featured && (
                                                <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                                                    <Star className="h-3 w-3 mr-1" />
                                                    Featured
                                                </Badge>
                                            )}
                                        </div>
                                        <CardTitle className="text-lg line-clamp-2">
                                            {relatedArticle.title}
                                        </CardTitle>
                                        <CardDescription className="line-clamp-2">
                                            {relatedArticle.excerpt}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1">
                                                    <User className="h-3 w-3" />
                                                    {relatedArticle.author.name}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {formatDate(relatedArticle.publishedAt)}
                                                </div>
                                            </div>
                                        </div>
                                        <Button
                                            size="sm"
                                            onClick={() => router.push(`/news/${relatedArticle.slug || relatedArticle.id}`)}
                                        >
                                            Read More
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
