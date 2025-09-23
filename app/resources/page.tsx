"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Clock, Download, Filter, Play, Search, Star, Users, Video, FileText, Code } from "lucide-react"

interface LearningResource {
  id: string
  title: string
  description: string
  category: string
  type: "video" | "document" | "interactive" | "course"
  duration: string
  difficulty: "beginner" | "intermediate" | "advanced"
  rating: number
  enrollments: number
  tags: string[]
  thumbnail: string
}

const mockResources: LearningResource[] = [
  {
    id: "1",
    title: "Introduction to Digital Literacy",
    description:
      "Learn the fundamentals of digital literacy including computer basics, internet safety, and digital communication.",
    category: "Digital Skills",
    type: "course",
    duration: "4 weeks",
    difficulty: "beginner",
    rating: 4.8,
    enrollments: 1247,
    tags: ["digital literacy", "basics", "computer skills"],
    thumbnail: "/digital-literacy-course.jpg",
  },
  {
    id: "2",
    title: "Python Programming for Beginners",
    description:
      "Start your programming journey with Python. Learn syntax, data structures, and build your first applications.",
    category: "Programming",
    type: "course",
    duration: "8 weeks",
    difficulty: "beginner",
    rating: 4.9,
    enrollments: 892,
    tags: ["python", "programming", "coding"],
    thumbnail: "/python-programming-course.png",
  },
  {
    id: "3",
    title: "Cybersecurity Fundamentals",
    description: "Understanding cybersecurity threats, protection strategies, and best practices for digital safety.",
    category: "Security",
    type: "video",
    duration: "2 hours",
    difficulty: "intermediate",
    rating: 4.7,
    enrollments: 654,
    tags: ["cybersecurity", "security", "protection"],
    thumbnail: "/cybersecurity-fundamentals.jpg",
  },
  {
    id: "4",
    title: "Web Development with HTML & CSS",
    description: "Build modern websites using HTML5 and CSS3. Learn responsive design and modern web standards.",
    category: "Web Development",
    type: "interactive",
    duration: "6 weeks",
    difficulty: "beginner",
    rating: 4.6,
    enrollments: 1156,
    tags: ["html", "css", "web development"],
    thumbnail: "/web-development-html-css.jpg",
  },
  {
    id: "5",
    title: "Data Analysis with Excel",
    description:
      "Master data analysis techniques using Microsoft Excel. Learn formulas, charts, and data visualization.",
    category: "Data Analysis",
    type: "document",
    duration: "3 weeks",
    difficulty: "intermediate",
    rating: 4.5,
    enrollments: 743,
    tags: ["excel", "data analysis", "spreadsheets"],
    thumbnail: "/excel-data-analysis.jpg",
  },
  {
    id: "6",
    title: "Mobile App Development Basics",
    description: "Introduction to mobile app development. Learn the fundamentals of creating apps for Android and iOS.",
    category: "Mobile Development",
    type: "course",
    duration: "10 weeks",
    difficulty: "advanced",
    rating: 4.8,
    enrollments: 456,
    tags: ["mobile", "app development", "android", "ios"],
    thumbnail: "/mobile-app-development.png",
  },
]

export default function LearningResourcesPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [filteredResources, setFilteredResources] = useState(mockResources)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    let filtered = mockResources

    if (searchTerm) {
      filtered = filtered.filter(
        (resource) =>
          resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          resource.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((resource) => resource.category === selectedCategory)
    }

    setFilteredResources(filtered)
  }, [searchTerm, selectedCategory])

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  const categories = ["all", ...Array.from(new Set(mockResources.map((r) => r.category)))]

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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push("/")}>
              ← Back to Dashboard
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">Learning Resources</h1>
              <p className="text-xs text-muted-foreground">Discover courses and materials</p>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6">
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
          {filteredResources.map((resource) => (
            <Card key={resource.id} className="hover:shadow-lg transition-shadow">
              <div className="aspect-video relative overflow-hidden rounded-t-lg">
                <img
                  src={resource.thumbnail || "/placeholder.svg"}
                  alt={resource.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {getTypeIcon(resource.type)}
                    {resource.type}
                  </Badge>
                </div>
                <div className="absolute top-2 right-2">
                  <Badge className={getDifficultyColor(resource.difficulty)}>{resource.difficulty}</Badge>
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
                      {resource.duration}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {resource.enrollments}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{resource.rating}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {resource.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1">
                    <Play className="mr-2 h-4 w-4" />
                    Start Learning
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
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
      </div>
    </div>
  )
}
