"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Clock, Download, Filter, Play, Search, Star, Users, Video, FileText, Code, Heart, Bookmark, Share2, Home } from "lucide-react"
import Hero from "@/components/hero"
import { toast } from "sonner"

interface LearningResource {
  id: string
  title: string
  description?: string
  category: string
  type?: "video" | "document" | "interactive" | "course"
  duration?: string
  difficulty?: "beginner" | "intermediate" | "advanced"
  rating?: number
  enrollments?: number
  tags?: string[]
  thumbnail?: string
  fileUrl?: string
  downloads?: number
}

const mockResources: LearningResource[] = [
  {
    id: "1",
    title: "Introduction to Digital Literacy",
    description: "Learn the fundamentals of digital literacy including basic computer operations, internet navigation, and digital safety.",
    category: "Digital Literacy",
    type: "course",
    duration: "4 hours",
    difficulty: "beginner",
    rating: 4.8,
    enrollments: 1247,
    tags: ["digital literacy", "beginners", "computer basics"],
    thumbnail: "/placeholder.jpg"
  },
  {
    id: "2",
    title: "Python Programming Fundamentals",
    description: "Master the basics of Python programming with hands-on exercises and real-world projects.",
    category: "Programming",
    type: "course",
    duration: "12 hours",
    difficulty: "intermediate",
    rating: 4.9,
    enrollments: 892,
    tags: ["python", "programming", "coding"],
    thumbnail: "/placeholder.jpg"
  },
  {
    id: "3",
    title: "Cybersecurity Essentials",
    description: "Understand the basics of cybersecurity, including threat identification and protection strategies.",
    category: "Cybersecurity",
    type: "course",
    duration: "6 hours",
    difficulty: "intermediate",
    rating: 4.7,
    enrollments: 634,
    tags: ["cybersecurity", "security", "protection"],
    thumbnail: "/placeholder.jpg"
  },
  {
    id: "4",
    title: "Web Development with HTML & CSS",
    description: "Build responsive websites using HTML5 and CSS3 with modern best practices.",
    category: "Web Development",
    type: "course",
    duration: "8 hours",
    difficulty: "beginner",
    rating: 4.6,
    enrollments: 1156,
    tags: ["html", "css", "web development"],
    thumbnail: "/placeholder.jpg"
  },
  {
    id: "5",
    title: "Data Analysis with Excel",
    description: "Learn advanced Excel techniques for data analysis and visualization.",
    category: "Data Analysis",
    type: "document",
    duration: "3 hours",
    difficulty: "beginner",
    rating: 4.5,
    enrollments: 743,
    tags: ["excel", "data analysis", "spreadsheets"],
    thumbnail: "/placeholder.jpg"
  },
  {
    id: "6",
    title: "Mobile App Development",
    description: "Introduction to mobile app development using modern frameworks and tools.",
    category: "Mobile Development",
    type: "course",
    duration: "15 hours",
    difficulty: "advanced",
    rating: 4.8,
    enrollments: 423,
    tags: ["mobile", "apps", "development"],
    thumbnail: "/placeholder.jpg"
  }
]

export default function LearningResourcesPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [filteredResources, setFilteredResources] = useState(mockResources)
  const [allResources, setAllResources] = useState<LearningResource[]>(mockResources)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(9)
  const [loading, setLoading] = useState(true)
  const [likedResources, setLikedResources] = useState<Set<string>>(new Set())
  const [bookmarkedResources, setBookmarkedResources] = useState<Set<string>>(new Set())

  // Allow all users to access resources (students, educators, admin)
  // No authentication redirect needed

  useEffect(() => {
    loadResources()
  }, [])

  const loadResources = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/resources?status=published')
      if (res.ok) {
        const data = await res.json()
        const mapped = data.resources.map((r: any) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          category: r.category,
          type: r.fileType?.includes('video') ? 'video' : r.fileType?.includes('pdf') ? 'document' : 'document',
          tags: r.tags || [],
          thumbnail: r.fileType?.startsWith('image') ? r.fileUrl : '/placeholder.jpg',
          fileUrl: r.fileUrl,
          downloads: r.downloads || 0
        }))
        setAllResources(mapped)
      }
    } catch (error) {
      console.error('Failed to load resources:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/resources")
        if (res.ok) {
          const data = await res.json()
          const mapped = (data.resources || []).map((r: any) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            category: r.category,
            type: r.isCourse ? "course" : (r.fileType?.includes("video") ? "video" : r.fileType?.includes("pdf") ? "document" : "document"),
            difficulty: r.difficulty || undefined,
            duration: r.duration || undefined,
            tags: r.tags || [],
            thumbnail: "/placeholder.jpg",
            fileUrl: r.fileUrl,
            downloads: r.downloads || 0
          }))
          setAllResources(mapped)
          setFilteredResources(mapped)
        }
      } catch (e) {
        // ignore
      }
    }
    // init from URL
    const sp = new URLSearchParams(window.location.search)
    const q = sp.get('q') || ''
    const cat = sp.get('category') || 'all'
    const p = Number(sp.get('page') || '1')
    const l = Number(sp.get('limit') || '9')
    if (q) setSearchTerm(q)
    if (cat) setSelectedCategory(cat)
    if (!Number.isNaN(p) && p > 0) setPage(p - 1)
    if (!Number.isNaN(l) && l > 0) setPageSize(l)
    load()
  }, [])

  useEffect(() => {
    let filtered = allResources

    if (searchTerm) {
      filtered = filtered.filter(
        (resource) =>
          resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (resource.description?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
          (resource.tags?.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())) || false),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((resource) => resource.category === selectedCategory)
    }

    setFilteredResources(filtered)
  }, [searchTerm, selectedCategory, allResources])

  // sync to URL
  useEffect(() => {
    const params = new URLSearchParams()
    if (searchTerm) params.set('q', searchTerm)
    if (selectedCategory !== 'all') params.set('category', selectedCategory)
    params.set('page', String(page + 1))
    params.set('limit', String(pageSize))
    const qs = params.toString()
    const url = qs ? `/resources?${qs}` : '/resources'
    window.history.replaceState(null, '', url)
  }, [searchTerm, selectedCategory, page, pageSize])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading resources...</p>
        </div>
      </div>
    )
  }

  const categories = ["all", ...Array.from(new Set(allResources.map((r) => r.category)))]

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-4 w-4" />
      case "document":
        return <FileText className="h-4 w-4" />
      case "interactive":
        return <Code className="h-4 w-4" />
      case "course":
        return <BookOpen className="h-4 w-4" />
      default:
        return <BookOpen className="h-4 w-4" />
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "advanced":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleLike = async (resourceId: string) => {
    if (!user) {
      toast.error("Please log in to like resources")
      return
    }

    try {
      const response = await fetch(`/api/resources/${resourceId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like" }),
      })

      if (response.ok) {
        const data = await response.json()
        const newLikedResources = new Set(likedResources)
        if (data.liked) {
          newLikedResources.add(resourceId)
          toast.success("Resource liked!")
        } else {
          newLikedResources.delete(resourceId)
          toast.success("Like removed")
        }
        setLikedResources(newLikedResources)
      }
    } catch (error) {
      console.error("Error liking resource:", error)
      toast.error("Failed to like resource")
    }
  }

  const handleBookmark = async (resourceId: string) => {
    if (!user) {
      toast.error("Please log in to bookmark resources")
      return
    }

    try {
      const response = await fetch(`/api/resources/${resourceId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "connect", connectionType: "bookmark" }),
      })

      if (response.ok) {
        const data = await response.json()
        const newBookmarkedResources = new Set(bookmarkedResources)
        if (data.connected) {
          newBookmarkedResources.add(resourceId)
          toast.success("Resource bookmarked!")
        } else {
          newBookmarkedResources.delete(resourceId)
          toast.success("Bookmark removed")
        }
        setBookmarkedResources(newBookmarkedResources)
      }
    } catch (error) {
      console.error("Error bookmarking resource:", error)
      toast.error("Failed to bookmark resource")
    }
  }

  const handleShare = async (resource: LearningResource) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: resource.title,
          text: resource.description || "",
          url: window.location.origin + `/resources/${resource.id}`,
        })
      } catch (error) {
        console.log("Share cancelled or failed")
      }
    } else {
      // Fallback to clipboard
      try {
        await navigator.clipboard.writeText(window.location.origin + `/resources/${resource.id}`)
        toast.success("Link copied to clipboard!")
      } catch (error) {
        toast.error("Failed to copy link")
      }
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Hero
        title={<>We Solve IT Problems With Technology</>}
        subtitle="Explore curated courses, documents, and interactive content."
        ctas={[{ label: "Browse Categories", href: "/resources", variant: "gradient" }]}
      />

      <div className="p-6">
        {/* Return Home Button */}
        <div className="mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(user?.role === 'admin' ? '/admin' : user?.role === 'educator' ? '/educator' : '/dashboard')}
            className="gap-2"
          >
            <Home className="h-4 w-4" />
            Return Home
          </Button>
        </div>
        {/* Search and Filter Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search resources, courses, or topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </Button>
            </div>
          </div>

          {/* Category Tabs */}
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7">
              {categories.map((category) => (
                <TabsTrigger key={category} value={category} className="text-xs">
                  {category === "all" ? "All" : category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.slice(page * pageSize, page * pageSize + pageSize).map((resource) => {
            // Select appropriate image based on resource type/category
            const getResourceImage = (resource: LearningResource) => {
              if (resource.category.toLowerCase().includes('python') || resource.title.toLowerCase().includes('python')) {
                return '/python-programming-course.png'
              } else if (resource.category.toLowerCase().includes('web') || resource.title.toLowerCase().includes('html') || resource.title.toLowerCase().includes('css')) {
                return '/web-development-html-css.jpg'
              } else if (resource.category.toLowerCase().includes('mobile') || resource.title.toLowerCase().includes('mobile') || resource.title.toLowerCase().includes('app')) {
                return '/mobile-app-development.png'
              } else if (resource.category.toLowerCase().includes('cybersecurity') || resource.title.toLowerCase().includes('security')) {
                return '/cybersecurity-fundamentals.jpg'
              } else if (resource.category.toLowerCase().includes('data') || resource.title.toLowerCase().includes('excel') || resource.title.toLowerCase().includes('analysis')) {
                return '/excel-data-analysis.jpg'
              } else if (resource.category.toLowerCase().includes('digital') || resource.title.toLowerCase().includes('literacy')) {
                return '/digital-literacy-course.jpg'
              } else if (resource.category.toLowerCase().includes('training') || resource.title.toLowerCase().includes('skills')) {
                return '/digital-skills-training.jpg'
              } else {
                return resource.thumbnail || '/placeholder.jpg'
              }
            }

            return (
              <Card key={resource.id} className="ui-shadow-elevated hover:scale-[1.01] transition-transform overflow-hidden">
                <div className="aspect-video relative overflow-hidden rounded-t-lg">
                  <img
                    src={getResourceImage(resource)}
                    alt={resource.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2">
                    <Badge variant="secondary" className="flex items-center gap-1 bg-white/90 text-black">
                      {getTypeIcon(resource.type || "document")}
                      {resource.type || "Document"}
                    </Badge>
                  </div>
                  <div className="absolute top-2 right-2">
                    <Badge className={`${getDifficultyColor(resource.difficulty || "beginner")} bg-white/90`}>
                      {resource.difficulty || "Beginner"}
                    </Badge>
                  </div>
                </div>

                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                      <CardDescription className="mt-2 line-clamp-3">{resource.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {resource.duration || "N/A"}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {resource.enrollments || 0}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{resource.rating || 0}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {resource.tags?.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <Button className="flex-1" onClick={() => router.push(`/resources/${resource.id}`)}>
                      {resource.type === 'video' ? (
                        <><Play className="mr-2 h-4 w-4" /> Watch Now</>
                      ) : (
                        <><BookOpen className="mr-2 h-4 w-4" /> View Resource</>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        try {
                          console.log('Downloading resource:', resource.id, resource.fileUrl)
                          // Track download
                          await fetch(`/api/resources/${resource.id}`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ action: "download" }),
                          })
                          // Download file
                          if (resource.fileUrl) {
                            window.open(resource.fileUrl, '_blank')
                            toast.success("Download started! Check your downloads folder.")
                          } else {
                            toast.error("No file available for download")
                          }
                        } catch (err) {
                          console.error('Download failed:', err)
                          toast.error("Failed to download resource")
                        }
                      }}
                      title="Download this resource (PDFs, videos, images, documents)"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Like, Bookmark, Share Actions */}
                  <div className="flex items-center justify-between pt-3 border-t">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLike(resource.id)}
                        className={likedResources.has(resource.id) ? "text-red-500" : "text-gray-500"}
                        title={likedResources.has(resource.id) ? "Unlike" : "Like this resource"}
                      >
                        <Heart className={`h-4 w-4 ${likedResources.has(resource.id) ? "fill-current" : ""}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleBookmark(resource.id)}
                        className={bookmarkedResources.has(resource.id) ? "text-blue-500" : "text-gray-500"}
                        title={bookmarkedResources.has(resource.id) ? "Remove bookmark" : "Bookmark this resource"}
                      >
                        <Bookmark className={`h-4 w-4 ${bookmarkedResources.has(resource.id) ? "fill-current" : ""}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleShare(resource)}
                        className="text-gray-500"
                        title="Share this resource"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {resource.enrollments || 0} enrolled
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {filteredResources.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No resources found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search terms or filters to find what you're looking for.
            </p>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between mt-8">
          <div className="text-sm text-muted-foreground">Page {page + 1} of {Math.max(1, Math.ceil(filteredResources.length / pageSize))}</div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.max(1, Math.ceil(filteredResources.length / pageSize)) })
                .slice(Math.max(0, page - 2), Math.min(Math.ceil(filteredResources.length / pageSize), page + 3))
                .map((_, idx) => {
                  const start = Math.max(0, page - 2)
                  const num = start + idx
                  return (
                    <Button key={num} variant={num === page ? 'default' : 'outline'} size="sm" onClick={() => setPage(num)}>
                      {num + 1}
                    </Button>
                  )
                })}
            </div>
            <Select value={String(pageSize)} onValueChange={(v) => { const n = Number(v); setPageSize(n); setPage(0) }}>
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6">6 / page</SelectItem>
                <SelectItem value="9">9 / page</SelectItem>
                <SelectItem value="12">12 / page</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  )
}
