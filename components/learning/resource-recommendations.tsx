"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    BookOpen,
    Star,
    Clock,
    Users,
    TrendingUp,
    Target,
    Award,
    Play,
    Download,
    Bookmark,
    ThumbsUp,
    Eye,
    Calendar,
    Tag,
    Zap,
    Lightbulb,
    CheckCircle
} from "lucide-react"

interface LearningResource {
    id: string
    title: string
    description: string
    type: "course" | "tutorial" | "documentation" | "video" | "article" | "book"
    category: string
    difficulty: "beginner" | "intermediate" | "advanced"
    duration: number // in minutes
    rating: number
    reviewCount: number
    enrolledCount: number
    author: {
        id: string
        name: string
        avatar?: string
    }
    tags: string[]
    imageUrl?: string
    isFree: boolean
    price?: number
    language: string
    lastUpdated: string
    prerequisites?: string[]
    learningOutcomes: string[]
    isBookmarked?: boolean
    isEnrolled?: boolean
    progress?: number
    completionRate?: number
}

interface RecommendationReason {
    type: "similar_interests" | "completion_based" | "trending" | "skill_gap" | "collaborative"
    title: string
    description: string
}

interface ResourceRecommendationsProps {
    userId?: string
    limit?: number
    showTabs?: boolean
    showFilters?: boolean
    className?: string
}

export default function ResourceRecommendations({
    userId,
    limit = 6,
    showTabs = true,
    showFilters = true,
    className = ""
}: ResourceRecommendationsProps) {
    const [resources, setResources] = useState<LearningResource[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState("recommended")
    const [selectedCategory, setSelectedCategory] = useState("all")
    const [selectedDifficulty, setSelectedDifficulty] = useState("all")
    const [bookmarkedResources, setBookmarkedResources] = useState<string[]>([])

    useEffect(() => {
        loadRecommendations()
    }, [selectedCategory, selectedDifficulty, activeTab])

    const loadRecommendations = async () => {
        try {
            setLoading(true)

            const params = new URLSearchParams()
            if (limit) params.set("limit", limit.toString())
            if (selectedCategory !== "all") params.set("category", selectedCategory)
            if (selectedDifficulty !== "all") params.set("difficulty", selectedDifficulty)
            if (userId) params.set("userId", userId)
            params.set("type", activeTab)

            const response = await fetch(`/api/resources/recommendations?${params}`)
            if (response.ok) {
                const data = await response.json()
                setResources(data.resources || [])
            } else {
                // Fallback to mock data
                loadMockData()
            }
        } catch (error) {
            console.error("Error loading recommendations:", error)
            loadMockData()
        } finally {
            setLoading(false)
        }
    }

    const loadMockData = () => {
        const mockResources: LearningResource[] = [
            {
                id: "1",
                title: "Advanced Python Programming",
                description: "Master advanced Python concepts including decorators, generators, and async programming",
                type: "course",
                category: "programming",
                difficulty: "advanced",
                duration: 480,
                rating: 4.8,
                reviewCount: 1247,
                enrolledCount: 8934,
                author: {
                    id: "1",
                    name: "Dr. Sarah Johnson",
                    avatar: "/placeholder-user.jpg"
                },
                tags: ["python", "programming", "advanced", "async"],
                imageUrl: "/python-programming-course.png",
                isFree: false,
                price: 99,
                language: "English",
                lastUpdated: new Date().toISOString(),
                prerequisites: ["Python Basics", "Object-Oriented Programming"],
                learningOutcomes: [
                    "Master advanced Python concepts",
                    "Build async applications",
                    "Implement design patterns"
                ],
                isBookmarked: false,
                isEnrolled: false,
                completionRate: 87
            },
            {
                id: "2",
                title: "Web Development Bootcamp",
                description: "Complete full-stack web development course covering HTML, CSS, JavaScript, React, and Node.js",
                type: "course",
                category: "web-development",
                difficulty: "beginner",
                duration: 1200,
                rating: 4.9,
                reviewCount: 2156,
                enrolledCount: 15678,
                author: {
                    id: "2",
                    name: "Mike Chen",
                    avatar: "/placeholder-user.jpg"
                },
                tags: ["html", "css", "javascript", "react", "nodejs"],
                imageUrl: "/web-development-html-css.jpg",
                isFree: true,
                language: "English",
                lastUpdated: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                learningOutcomes: [
                    "Build responsive websites",
                    "Create dynamic web applications",
                    "Deploy applications to the cloud"
                ],
                isBookmarked: true,
                isEnrolled: true,
                progress: 65,
                completionRate: 92
            },
            {
                id: "3",
                title: "Data Science with Python",
                description: "Learn data analysis, visualization, and machine learning using Python and popular libraries",
                type: "course",
                category: "data-science",
                difficulty: "intermediate",
                duration: 720,
                rating: 4.7,
                reviewCount: 987,
                enrolledCount: 5432,
                author: {
                    id: "3",
                    name: "Dr. Emily Rodriguez",
                    avatar: "/placeholder-user.jpg"
                },
                tags: ["python", "data-science", "machine-learning", "pandas", "numpy"],
                imageUrl: "/excel-data-analysis.jpg",
                isFree: false,
                price: 149,
                language: "English",
                lastUpdated: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
                prerequisites: ["Python Basics", "Statistics"],
                learningOutcomes: [
                    "Analyze data with Python",
                    "Create data visualizations",
                    "Build machine learning models"
                ],
                isBookmarked: false,
                isEnrolled: false,
                completionRate: 78
            },
            {
                id: "4",
                title: "Mobile App Development",
                description: "Build cross-platform mobile applications using React Native and Flutter",
                type: "course",
                category: "mobile-development",
                difficulty: "intermediate",
                duration: 600,
                rating: 4.6,
                reviewCount: 743,
                enrolledCount: 3214,
                author: {
                    id: "4",
                    name: "Alex Thompson",
                    avatar: "/placeholder-user.jpg"
                },
                tags: ["react-native", "flutter", "mobile", "javascript", "dart"],
                imageUrl: "/mobile-app-development.png",
                isFree: true,
                language: "English",
                lastUpdated: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
                learningOutcomes: [
                    "Build cross-platform apps",
                    "Implement native features",
                    "Deploy to app stores"
                ],
                isBookmarked: true,
                isEnrolled: false,
                completionRate: 85
            },
            {
                id: "5",
                title: "Cybersecurity Fundamentals",
                description: "Learn essential cybersecurity concepts and best practices for protecting digital assets",
                type: "course",
                category: "cybersecurity",
                difficulty: "beginner",
                duration: 360,
                rating: 4.8,
                reviewCount: 456,
                enrolledCount: 2789,
                author: {
                    id: "5",
                    name: "Security Expert Team",
                    avatar: "/placeholder-user.jpg"
                },
                tags: ["cybersecurity", "security", "networking", "encryption"],
                imageUrl: "/cybersecurity-fundamentals.jpg",
                isFree: false,
                price: 79,
                language: "English",
                lastUpdated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                learningOutcomes: [
                    "Understand security threats",
                    "Implement security measures",
                    "Conduct security assessments"
                ],
                isBookmarked: false,
                isEnrolled: false,
                completionRate: 91
            },
            {
                id: "6",
                title: "Digital Skills Training",
                description: "Comprehensive digital literacy course covering essential computer and internet skills",
                type: "course",
                category: "digital-literacy",
                difficulty: "beginner",
                duration: 240,
                rating: 4.9,
                reviewCount: 1234,
                enrolledCount: 9876,
                author: {
                    id: "6",
                    name: "ICT Education Team",
                    avatar: "/placeholder-user.jpg"
                },
                tags: ["digital-literacy", "computer-basics", "internet", "productivity"],
                imageUrl: "/digital-skills-training.jpg",
                isFree: true,
                language: "English",
                lastUpdated: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                learningOutcomes: [
                    "Master computer basics",
                    "Navigate the internet safely",
                    "Use productivity software"
                ],
                isBookmarked: true,
                isEnrolled: true,
                progress: 30,
                completionRate: 95
            }
        ]

        setResources(mockResources)
    }

    const handleBookmark = async (resourceId: string) => {
        try {
            const isBookmarked = bookmarkedResources.includes(resourceId)
            const newBookmarks = isBookmarked
                ? bookmarkedResources.filter(id => id !== resourceId)
                : [...bookmarkedResources, resourceId]

            setBookmarkedResources(newBookmarks)

            // Update local state
            setResources(prev => prev.map(resource =>
                resource.id === resourceId
                    ? { ...resource, isBookmarked: !isBookmarked }
                    : resource
            ))
        } catch (error) {
            console.error("Error bookmarking resource:", error)
        }
    }

    const handleEnroll = async (resourceId: string) => {
        try {
            // Update local state
            setResources(prev => prev.map(resource =>
                resource.id === resourceId
                    ? { ...resource, isEnrolled: true, progress: 0 }
                    : resource
            ))
        } catch (error) {
            console.error("Error enrolling in resource:", error)
        }
    }

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case "beginner": return "bg-green-100 text-green-800"
            case "intermediate": return "bg-yellow-100 text-yellow-800"
            case "advanced": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    const getTypeIcon = (type: string) => {
        switch (type) {
            case "course": return BookOpen
            case "video": return Play
            case "article": return BookOpen
            case "tutorial": return Lightbulb
            case "documentation": return BookOpen
            case "book": return BookOpen
            default: return BookOpen
        }
    }

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60)
        const mins = minutes % 60
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    const getImageForResource = (resource: LearningResource) => {
        if (resource.imageUrl) return resource.imageUrl

        const categoryImages: Record<string, string> = {
            'programming': '/python-programming-course.png',
            'web-development': '/web-development-html-css.jpg',
            'data-science': '/excel-data-analysis.jpg',
            'mobile-development': '/mobile-app-development.png',
            'cybersecurity': '/cybersecurity-fundamentals.jpg',
            'digital-literacy': '/digital-skills-training.jpg'
        }

        return categoryImages[resource.category] || '/placeholder.jpg'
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
                    <Target className="h-6 w-6 text-primary" />
                    <div>
                        <h2 className="text-2xl font-bold">Recommended Resources</h2>
                        <p className="text-muted-foreground">Personalized learning recommendations for you</p>
                    </div>
                </div>
                <Button variant="outline" size="sm">
                    View All Resources
                </Button>
            </div>

            {/* Filters */}
            {showFilters && (
                <div className="flex flex-wrap gap-4">
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                        <option value="all">All Categories</option>
                        <option value="programming">Programming</option>
                        <option value="web-development">Web Development</option>
                        <option value="data-science">Data Science</option>
                        <option value="mobile-development">Mobile Development</option>
                        <option value="cybersecurity">Cybersecurity</option>
                        <option value="digital-literacy">Digital Literacy</option>
                    </select>

                    <select
                        value={selectedDifficulty}
                        onChange={(e) => setSelectedDifficulty(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                        <option value="all">All Levels</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                    </select>
                </div>
            )}

            {/* Tabs */}
            {showTabs && (
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="recommended">Recommended</TabsTrigger>
                        <TabsTrigger value="trending">Trending</TabsTrigger>
                        <TabsTrigger value="bookmarked">Bookmarked</TabsTrigger>
                        <TabsTrigger value="enrolled">My Learning</TabsTrigger>
                    </TabsList>

                    <TabsContent value="recommended" className="space-y-4">
                        <ResourceGrid resources={resources} onBookmark={handleBookmark} onEnroll={handleEnroll} />
                    </TabsContent>

                    <TabsContent value="trending" className="space-y-4">
                        <ResourceGrid resources={resources.filter(r => r.rating >= 4.5)} onBookmark={handleBookmark} onEnroll={handleEnroll} />
                    </TabsContent>

                    <TabsContent value="bookmarked" className="space-y-4">
                        <ResourceGrid resources={resources.filter(r => r.isBookmarked)} onBookmark={handleBookmark} onEnroll={handleEnroll} />
                    </TabsContent>

                    <TabsContent value="enrolled" className="space-y-4">
                        <ResourceGrid resources={resources.filter(r => r.isEnrolled)} onBookmark={handleBookmark} onEnroll={handleEnroll} showProgress />
                    </TabsContent>
                </Tabs>
            )}

            {/* Default view when tabs are disabled */}
            {!showTabs && (
                <ResourceGrid resources={resources} onBookmark={handleBookmark} onEnroll={handleEnroll} />
            )}
        </div>
    )
}

interface ResourceGridProps {
    resources: LearningResource[]
    onBookmark: (id: string) => void
    onEnroll: (id: string) => void
    showProgress?: boolean
}

function ResourceGrid({ resources, onBookmark, onEnroll, showProgress = false }: ResourceGridProps) {
    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case "beginner": return "bg-green-100 text-green-800"
            case "intermediate": return "bg-yellow-100 text-yellow-800"
            case "advanced": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    const getTypeIcon = (type: string) => {
        switch (type) {
            case "course": return BookOpen
            case "video": return Play
            case "article": return BookOpen
            case "tutorial": return Lightbulb
            case "documentation": return BookOpen
            case "book": return BookOpen
            default: return BookOpen
        }
    }

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60)
        const mins = minutes % 60
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
    }

    const getImageForResource = (resource: LearningResource) => {
        if (resource.imageUrl) return resource.imageUrl

        const categoryImages: Record<string, string> = {
            'programming': '/python-programming-course.png',
            'web-development': '/web-development-html-css.jpg',
            'data-science': '/excel-data-analysis.jpg',
            'mobile-development': '/mobile-app-development.png',
            'cybersecurity': '/cybersecurity-fundamentals.jpg',
            'digital-literacy': '/digital-skills-training.jpg'
        }

        return categoryImages[resource.category] || '/placeholder.jpg'
    }

    if (resources.length === 0) {
        return (
            <div className="text-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No resources found</h3>
                <p className="text-muted-foreground">
                    Try adjusting your filters or check back later for new content
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource) => {
                const TypeIcon = getTypeIcon(resource.type)

                // Safe fallbacks
                const authorName = (resource as any).author?.name || (resource as any).uploadedBy?.name || "Unknown"
                const durationText = formatDuration((resource as any).duration || "")
                const rating = (resource as any).rating ?? 0
                const tags: string[] = Array.isArray((resource as any).tags) ? (resource as any).tags : []
                const isFree = (resource as any).isFree ?? true
                const price = (resource as any).price ?? 0
                const completionRate = (resource as any).completionRate ?? undefined
                const enrolledCount = (resource as any).enrolledCount ?? (resource as any)._count?.enrollments ?? 0
                const isBookmarked = (resource as any).isBookmarked ?? false

                return (
                    <Card key={resource.id} className="hover:shadow-md transition-shadow ui-shadow-elevated">
                        <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <TypeIcon className="h-4 w-4 text-primary" />
                                        <Badge variant="outline" className="capitalize">
                                            {resource.type}
                                        </Badge>
                                        <Badge className={getDifficultyColor(resource.difficulty)}>
                                            {resource.difficulty}
                                        </Badge>
                                    </div>
                                    <CardTitle className="text-lg mb-2 line-clamp-2">{resource.title}</CardTitle>
                                    <CardDescription className="line-clamp-2">
                                        {resource.description}
                                    </CardDescription>
                                </div>
                                <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                                    <img
                                        src={getImageForResource(resource)}
                                        alt={resource.title}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {/* Progress bar for enrolled resources */}
                            {showProgress && resource.isEnrolled && resource.progress !== undefined && (
                                <div className="mb-4">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Progress</span>
                                        <span>{resource.progress}%</span>
                                    </div>
                                    <Progress value={resource.progress} className="h-2" />
                                </div>
                            )}

                            {/* Author and metadata */}
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                                <div className="flex items-center gap-1">
                                    <Users className="h-4 w-4" />
                                    {authorName}
                                </div>
                                <div className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    {durationText}
                                </div>
                                <div className="flex items-center gap-1">
                                    <Star className="h-4 w-4 text-yellow-500" />
                                    {rating}
                                </div>
                            </div>

                            {/* Tags */}
                            {tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mb-4">
                                    {tags.slice(0, 3).map((tag, index) => (
                                        <Badge key={index} variant="outline" className="text-xs">
                                            {tag}
                                        </Badge>
                                    ))}
                                    {tags.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                            +{tags.length - 3}
                                        </Badge>
                                    )}
                                </div>
                            )}

                            {/* Price and enrollment info */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    {isFree ? (
                                        <Badge className="bg-green-100 text-green-800">Free</Badge>
                                    ) : (
                                        <span className="font-semibold">${price}</span>
                                    )}
                                    {completionRate && (
                                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                            <CheckCircle className="h-4 w-4" />
                                            {completionRate}% completion
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                    <Users className="h-4 w-4" />
                                    {Number(enrolledCount).toLocaleString()}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => onBookmark(resource.id)}
                                        className={isBookmarked ? "text-blue-500" : ""}
                                    >
                                        <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
                                    </Button>
                                    <Button variant="ghost" size="sm">
                                        <ThumbsUp className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                    {resource.isEnrolled ? (
                                        <Button size="sm">
                                            <Play className="h-4 w-4 mr-1" />
                                            Continue
                                        </Button>
                                    ) : (
                                        <Button
                                            size="sm"
                                            onClick={() => onEnroll(resource.id)}
                                            disabled={!resource.isFree && !resource.price}
                                        >
                                            {resource.isFree ? "Start Free" : "Enroll"}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
