"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Clock, Eye, Search, Share2, Bookmark, TrendingUp, Globe, Zap, Users } from "lucide-react"

interface NewsArticle {
  id: string
  title: string
  excerpt: string
  content: string
  category: "technology" | "education" | "policy" | "innovation" | "events"
  author: string
  publishedAt: string
  readTime: string
  views: number
  featured: boolean
  tags: string[]
  imageUrl: string
}

const mockNews: NewsArticle[] = [
  {
    id: "1",
    title: "Zimbabwe Launches National Digital Transformation Strategy 2024",
    excerpt:
      "Government unveils comprehensive plan to accelerate digital adoption across all sectors, targeting 80% digital literacy by 2030.",
    content:
      "The Government of Zimbabwe has officially launched its National Digital Transformation Strategy 2024, marking a significant milestone in the country's journey towards becoming a digitally enabled society...",
    category: "policy",
    author: "Ministry of ICT",
    publishedAt: "2024-01-15",
    readTime: "5 min read",
    views: 2847,
    featured: true,
    tags: ["digital transformation", "policy", "government", "2030 vision"],
    imageUrl: "/digital-transformation-zimbabwe.jpg",
  },
  {
    id: "2",
    title: "New AI Research Center Opens at University of Zimbabwe",
    excerpt:
      "State-of-the-art facility will focus on developing AI solutions for agriculture, healthcare, and education sectors.",
    content:
      "The University of Zimbabwe has inaugurated a cutting-edge Artificial Intelligence Research Center, positioning the institution at the forefront of AI innovation in Southern Africa...",
    category: "innovation",
    author: "Dr. Sarah Mukamuri",
    publishedAt: "2024-01-12",
    readTime: "4 min read",
    views: 1923,
    featured: true,
    tags: ["AI", "research", "university", "innovation"],
    imageUrl: "/ai-research-center.jpg",
  },
  {
    id: "3",
    title: "Digital Skills Training Program Reaches 10,000 Participants",
    excerpt:
      "Nationwide initiative to bridge the digital divide achieves major milestone with participants from all 10 provinces.",
    content:
      "The Zimbabwe Digital Skills Training Program has successfully trained over 10,000 participants across the country, marking a significant achievement in the government's efforts to bridge the digital divide...",
    category: "education",
    author: "ICT Training Coordinator",
    publishedAt: "2024-01-10",
    readTime: "3 min read",
    views: 1456,
    featured: false,
    tags: ["digital skills", "training", "education", "digital divide"],
    imageUrl: "/digital-skills-training.jpg",
  },
  {
    id: "4",
    title: "Zimbabwe's First 5G Network Goes Live in Harare",
    excerpt:
      "Telecommunications milestone as the capital city becomes the first to experience ultra-fast 5G connectivity.",
    content:
      "History was made today as Zimbabwe's first commercial 5G network went live in Harare, offering unprecedented internet speeds and connectivity to businesses and residents...",
    category: "technology",
    author: "Tech Reporter",
    publishedAt: "2024-01-08",
    readTime: "6 min read",
    views: 3421,
    featured: true,
    tags: ["5G", "telecommunications", "Harare", "connectivity"],
    imageUrl: "/5g-network-zimbabwe.jpg",
  },
  {
    id: "5",
    title: "ICT Innovation Challenge 2024 Opens for Applications",
    excerpt:
      "Young entrepreneurs invited to submit innovative tech solutions addressing local challenges. Winner receives $50,000 funding.",
    content:
      "The annual ICT Innovation Challenge is now accepting applications from young Zimbabwean entrepreneurs and innovators. This year's theme focuses on developing technology solutions that address pressing local challenges...",
    category: "events",
    author: "Innovation Hub",
    publishedAt: "2024-01-05",
    readTime: "4 min read",
    views: 2156,
    featured: false,
    tags: ["innovation", "entrepreneurship", "challenge", "funding"],
    imageUrl: "/ict-innovation-challenge.jpg",
  },
  {
    id: "6",
    title: "Cybersecurity Awareness Month: Protecting Zimbabwe's Digital Future",
    excerpt: "National campaign launched to educate citizens about online safety and cybersecurity best practices.",
    content:
      "As Zimbabwe continues its digital transformation journey, the importance of cybersecurity cannot be overstated. This month-long awareness campaign aims to educate citizens about protecting themselves online...",
    category: "technology",
    author: "Cybersecurity Team",
    publishedAt: "2024-01-03",
    readTime: "7 min read",
    views: 1789,
    featured: false,
    tags: ["cybersecurity", "awareness", "digital safety", "education"],
    imageUrl: "/cybersecurity-awareness.jpg",
  },
]

export default function NewsPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [filteredNews, setFilteredNews] = useState(mockNews)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    let filtered = mockNews

    if (searchTerm) {
      filtered = filtered.filter(
        (article) =>
          article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
          article.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((article) => article.category === selectedCategory)
    }

    setFilteredNews(filtered)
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

  const categories = ["all", "technology", "education", "policy", "innovation", "events"]
  const featuredNews = mockNews.filter((article) => article.featured)

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "technology":
        return <Zap className="h-4 w-4" />
      case "education":
        return <Users className="h-4 w-4" />
      case "policy":
        return <Globe className="h-4 w-4" />
      case "innovation":
        return <TrendingUp className="h-4 w-4" />
      case "events":
        return <Calendar className="h-4 w-4" />
      default:
        return <Globe className="h-4 w-4" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "technology":
        return "bg-blue-100 text-blue-800"
      case "education":
        return "bg-green-100 text-green-800"
      case "policy":
        return "bg-purple-100 text-purple-800"
      case "innovation":
        return "bg-orange-100 text-orange-800"
      case "events":
        return "bg-pink-100 text-pink-800"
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
              <h1 className="text-xl font-bold text-foreground">News & Updates</h1>
              <p className="text-xs text-muted-foreground">Stay informed about Zimbabwe's ICT developments</p>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6">
        {/* Featured News Section */}
        {featuredNews.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Featured Stories</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredNews.slice(0, 2).map((article) => (
                <Card key={article.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-video relative overflow-hidden">
                    <img
                      src={article.imageUrl || "/placeholder.svg"}
                      alt={article.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      <Badge className={getCategoryColor(article.category)}>
                        <div className="flex items-center gap-1">
                          {getCategoryIcon(article.category)}
                          {article.category}
                        </div>
                      </Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="text-xl line-clamp-2">{article.title}</CardTitle>
                    <CardDescription className="line-clamp-3 text-base">{article.excerpt}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-4">
                        <span>{article.author}</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(article.publishedAt).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {article.readTime}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        {article.views.toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {article.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Bookmark className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search news articles, updates, or topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
              {categories.map((category) => (
                <TabsTrigger key={category} value={category} className="text-xs">
                  {category === "all" ? "All" : category.charAt(0).toUpperCase() + category.slice(1)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* News Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews
            .filter((article) => !article.featured)
            .map((article) => (
              <Card key={article.id} className="hover:shadow-lg transition-shadow">
                <div className="aspect-video relative overflow-hidden rounded-t-lg">
                  <img
                    src={article.imageUrl || "/placeholder.svg"}
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2">
                    <Badge className={getCategoryColor(article.category)}>
                      <div className="flex items-center gap-1">
                        {getCategoryIcon(article.category)}
                        {article.category}
                      </div>
                    </Badge>
                  </div>
                </div>

                <CardHeader>
                  <CardTitle className="text-lg line-clamp-2">{article.title}</CardTitle>
                  <CardDescription className="line-clamp-3">{article.excerpt}</CardDescription>
                </CardHeader>

                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(article.publishedAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {article.readTime}
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {article.views.toLocaleString()}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {article.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <Button variant="outline" className="flex-1 mr-2 bg-transparent">
                      Read More
                    </Button>
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm">
                        <Bookmark className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        {filteredNews.length === 0 && (
          <div className="text-center py-12">
            <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No articles found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search terms or filters to find what you're looking for.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
