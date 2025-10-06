"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Newspaper,
    Search,
    Filter,
    Calendar,
    User,
    Tag,
    Eye,
    Heart,
    MessageSquare,
    Share,
    Bookmark,
    TrendingUp,
    Clock,
    Star
} from "lucide-react"

interface NewsArticle {
    id: string
    title: string
    content: string
    excerpt: string
    author: {
        id: string
        name: string
        email: string
    }
    category: string
    tags: string[]
    featured: boolean
    publishedAt: string
    imageUrl?: string
    readTime: number
    views: number
    likes: number
    comments: number
    isBookmarked?: boolean
    isLiked?: boolean
}

interface NewsFeedProps {
    limit?: number
    showFilters?: boolean
    showSearch?: boolean
    category?: string
    featured?: boolean
    className?: string
}

export default function NewsFeed({
    limit = 6,
    showFilters = true,
    showSearch = true,
    category,
    featured,
    className = ""
}: NewsFeedProps) {
    const [articles, setArticles] = useState<NewsArticle[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [selectedCategory, setSelectedCategory] = useState(category || "all")
    const [selectedTag, setSelectedTag] = useState("all")
    const [sortBy, setSortBy] = useState("newest")
    const [bookmarkedArticles, setBookmarkedArticles] = useState<string[]>([])
    const [likedArticles, setLikedArticles] = useState<string[]>([])

    useEffect(() => {
        loadNewsArticles()
    }, [selectedCategory, selectedTag, sortBy, searchTerm])

    const loadNewsArticles = async () => {
        try {
            setLoading(true)

            const params = new URLSearchParams()
            if (limit) params.set("limit", limit.toString())
            if (selectedCategory !== "all") params.set("category", selectedCategory)
            if (selectedTag !== "all") params.set("tag", selectedTag)
            if (searchTerm) params.set("search", searchTerm)
            if (featured) params.set("featured", "true")
            params.set("published", "true")
            params.set("sort", sortBy)

            const response = await fetch(`/api/news?${params}`)
            if (response.ok) {
                const data = await response.json()
                setArticles(data.news || [])
            } else {
                console.error("Failed to load news articles")
            }
        } catch (error) {
            console.error("Error loading news articles:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleBookmark = async (articleId: string) => {
        try {
            const isBookmarked = bookmarkedArticles.includes(articleId)
            const newBookmarks = isBookmarked
                ? bookmarkedArticles.filter(id => id !== articleId)
                : [...bookmarkedArticles, articleId]

            setBookmarkedArticles(newBookmarks)

            // Update local state
            setArticles(prev => prev.map(article =>
                article.id === articleId
                    ? { ...article, isBookmarked: !isBookmarked }
                    : article
            ))
        } catch (error) {
            console.error("Error bookmarking article:", error)
        }
    }

    const handleLike = async (articleId: string) => {
        try {
            const isLiked = likedArticles.includes(articleId)
            const newLikes = isLiked
                ? likedArticles.filter(id => id !== articleId)
                : [...likedArticles, articleId]

            setLikedArticles(newLikes)

            // Update local state
            setArticles(prev => prev.map(article =>
                article.id === articleId
                    ? {
                        ...article,
                        isLiked: !isLiked,
                        likes: isLiked ? article.likes - 1 : article.likes + 1
                    }
                    : article
            ))
        } catch (error) {
            console.error("Error liking article:", error)
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    const formatReadTime = (minutes: number) => {
        return `${minutes} min read`
    }

    const getCategoryColor = (category: string) => {
        const colors: Record<string, string> = {
            'technology': 'bg-blue-100 text-blue-800',
            'education': 'bg-green-100 text-green-800',
            'innovation': 'bg-purple-100 text-purple-800',
            'announcement': 'bg-orange-100 text-orange-800',
            'update': 'bg-yellow-100 text-yellow-800',
            'event': 'bg-pink-100 text-pink-800'
        }
        return colors[category] || 'bg-gray-100 text-gray-800'
    }

    const getImageForArticle = (article: NewsArticle) => {
        // Use article image if available, otherwise use category-based images
        if (article.imageUrl) return article.imageUrl

        const categoryImages: Record<string, string> = {
            'technology': '/5g-network-zimbabwe.jpg',
            'education': '/digital-literacy-course.jpg',
            'innovation': '/ict-innovation-challenge.jpg',
            'announcement': '/cybersecurity-awareness.jpg',
            'update': '/digital-transformation-zimbabwe.jpg',
            'event': '/ai-research-center.jpg'
        }

        return categoryImages[article.category] || '/placeholder.jpg'
    }

    if (loading) {
        return (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                        <CardHeader>
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    return (
        <div className={`space-y-6 ${className}`}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Newspaper className="h-6 w-6 text-primary" />
                    <div>
                        <h2 className="text-2xl font-bold">Latest News</h2>
                        <p className="text-muted-foreground">Stay updated with the latest developments</p>
                    </div>
                </div>
                <Button variant="outline" size="sm">
                    View All News
                </Button>
            </div>

            {/* Filters and Search */}
            {showFilters && (
                <div className="flex flex-col md:flex-row gap-4">
                    {showSearch && (
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search news articles..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    )}

                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Categories</SelectItem>
                            <SelectItem value="technology">Technology</SelectItem>
                            <SelectItem value="education">Education</SelectItem>
                            <SelectItem value="innovation">Innovation</SelectItem>
                            <SelectItem value="announcement">Announcements</SelectItem>
                            <SelectItem value="update">Updates</SelectItem>
                            <SelectItem value="event">Events</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">Newest First</SelectItem>
                            <SelectItem value="oldest">Oldest First</SelectItem>
                            <SelectItem value="popular">Most Popular</SelectItem>
                            <SelectItem value="trending">Trending</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}

            {/* News Articles */}
            <div className="grid gap-6">
                {articles.map((article) => (
                    <Card key={article.id} className="hover:shadow-md transition-shadow ui-shadow-elevated">
                        <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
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
                                    <CardTitle className="text-xl mb-2">{article.title}</CardTitle>
                                    <CardDescription className="text-base">
                                        {article.excerpt}
                                    </CardDescription>
                                </div>
                                {article.imageUrl && (
                                    <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                                        <img
                                            src={getImageForArticle(article)}
                                            alt={article.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                                <div className="flex items-center gap-4">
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
                                        {formatReadTime(article.readTime)}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1">
                                        <Eye className="h-4 w-4" />
                                        {article.views}
                                    </div>
                                </div>
                            </div>

                            {/* Tags */}
                            {article.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {article.tags.slice(0, 3).map((tag, index) => (
                                        <Badge key={index} variant="outline" className="text-xs">
                                            <Tag className="h-3 w-3 mr-1" />
                                            {tag}
                                        </Badge>
                                    ))}
                                    {article.tags.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                            +{article.tags.length - 3} more
                                        </Badge>
                                    )}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleLike(article.id)}
                                        className={article.isLiked ? "text-red-500" : ""}
                                    >
                                        <Heart className={`h-4 w-4 mr-1 ${article.isLiked ? "fill-current" : ""}`} />
                                        {article.likes}
                                    </Button>
                                    <Button variant="ghost" size="sm">
                                        <MessageSquare className="h-4 w-4 mr-1" />
                                        {article.comments}
                                    </Button>
                                    <Button variant="ghost" size="sm">
                                        <Share className="h-4 w-4 mr-1" />
                                        Share
                                    </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleBookmark(article.id)}
                                        className={article.isBookmarked ? "text-blue-500" : ""}
                                    >
                                        <Bookmark className={`h-4 w-4 ${article.isBookmarked ? "fill-current" : ""}`} />
                                    </Button>
                                    <Button size="sm">
                                        Read More
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Load More */}
            {articles.length >= limit && (
                <div className="text-center">
                    <Button variant="outline">
                        Load More Articles
                    </Button>
                </div>
            )}

            {/* Empty State */}
            {articles.length === 0 && !loading && (
                <div className="text-center py-12">
                    <Newspaper className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No articles found</h3>
                    <p className="text-muted-foreground mb-4">
                        Try adjusting your filters or search terms
                    </p>
                    <Button onClick={() => {
                        setSearchTerm("")
                        setSelectedCategory("all")
                        setSelectedTag("all")
                    }}>
                        Clear Filters
                    </Button>
                </div>
            )}
        </div>
    )
}
