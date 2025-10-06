"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Script from "next/script"
import { Calendar, Clock, Eye, Search, Share2, Bookmark, TrendingUp, Globe, Zap, Users, Edit, Trash2 } from "lucide-react"
import Hero from "@/components/hero"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Metadata } from "next"

interface NewsArticle {
  id: string
  slug?: string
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

const mockNews: NewsArticle[] = []

export default function NewsPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [filteredNews, setFilteredNews] = useState(mockNews)
  const [allNews, setAllNews] = useState<NewsArticle[]>(mockNews)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editing, setEditing] = useState<NewsArticle | null>(null)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(9)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/news")
        if (res.ok) {
          const data = await res.json()
          const mapped: NewsArticle[] = (data.news || []).map((n: any) => ({
            id: n.id,
            slug: n.slug,
            title: n.title,
            excerpt: n.content?.slice(0, 160) || "",
            content: n.content,
            category: n.category,
            author: n.authorId,
            publishedAt: n.createdAt,
            readTime: `${Math.max(1, Math.ceil(((n.content || '').split(/\s+/).length) / 200))} min read`,
            views: 0,
            featured: !!n.featured,
            tags: [],
            imageUrl: n.imageUrl || "/placeholder.jpg",
          }))
          setAllNews(mapped)
          setFilteredNews(mapped)
        }
      } catch (e) { }
    }
    // initialize from URL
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
    let filtered = allNews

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
  }, [searchTerm, selectedCategory, allNews])

  // sync filters/pagination to URL
  useEffect(() => {
    const params = new URLSearchParams()
    if (searchTerm) params.set('q', searchTerm)
    if (selectedCategory !== 'all') params.set('category', selectedCategory)
    params.set('page', String(page + 1))
    params.set('limit', String(pageSize))
    const qs = params.toString()
    const url = qs ? `/news?${qs}` : '/news'
    window.history.replaceState(null, '', url)
  }, [searchTerm, selectedCategory, page, pageSize])

  const handleEditArticle = (article: NewsArticle) => {
    setEditing({ ...article })
    setIsEditDialogOpen(true)
  }

  const submitEdit = async () => {
    if (!editing) return

    try {
      const res = await fetch("/api/news", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          title: editing.title,
          content: editing.content,
          category: editing.category,
          imageUrl: editing.imageUrl,
          tags: editing.tags,
          featured: editing.featured,
        }),
      })

      if (res.ok) {
        const { news } = await res.json()
        toast.success("Article updated successfully")
        setAllNews((prev) => prev.map((a) => (a.id === editing.id ? { ...a, ...news } : a)))
        setIsEditDialogOpen(false)
        setEditing(null)
      } else {
        const error = await res.json()
        toast.error(error.error || "Failed to update article")
      }
    } catch (error) {
      console.error("Error updating article:", error)
      toast.error("Failed to update article")
    }
  }

  const handleDeleteArticle = (articleId: string) => {
    const previous = allNews
    setAllNews((prev) => prev.filter((article) => article.id !== articleId))
    const run = async () => {
      const res = await fetch("/api/news", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: articleId }),
      })
      if (res.ok) toast.success("Article deleted")
      else {
        toast.error("Failed to delete article")
        setAllNews(previous)
      }
    }
    run()
  }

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
  const featuredNews = allNews.filter((article) => article.featured)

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
      <Hero
        title={<>Stay Updated with ICT News</>}
        subtitle="Latest technology, policy, education, and innovation stories across Zimbabwe."
        ctas={[{ label: "Browse Resources", href: "/resources", variant: "primaryOutline" }]}
      />

      <div className="p-6">
        {/* Featured News Section */}
        {featuredNews.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Featured Stories</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredNews.slice(0, 2).map((article) => (
                <Card key={article.id} className="overflow-hidden ui-shadow-elevated transition-shadow">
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
                    <CardDescription className="line-clamp-3 text-base">
                      {article.excerpt ? article.excerpt.replace(/<[^>]*>/g, '').substring(0, 200) + '...' : 'No excerpt available'}
                    </CardDescription>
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
                        {article.featured && (
                          <Badge className="ml-2">Featured</Badge>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Bookmark className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Share2 className="h-4 w-4" />
                        </Button>
                        {user?.role === "admin" && (
                          <>
                            <Button variant="outline" size="sm" onClick={() => handleEditArticle(article)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Article</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{article.title}"? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteArticle(article.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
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
            .slice(page * pageSize, page * pageSize + pageSize)
            .map((article) => {
              // Select appropriate image based on article content
              const getNewsImage = (article: NewsArticle) => {
                if (article.title.toLowerCase().includes('ai') || article.title.toLowerCase().includes('artificial intelligence')) {
                  return '/# AI Productivity Revolution in the Workplace 📈….jpg'
                } else if (article.title.toLowerCase().includes('data') || article.title.toLowerCase().includes('numbers')) {
                  return '/In the world of numbers, a silent revolution is….jpg'
                } else if (article.title.toLowerCase().includes('uncertainty') || article.title.toLowerCase().includes('business')) {
                  return '/How to Act in the Face of Uncertainty - WSJ.jpg'
                } else if (article.title.toLowerCase().includes('innovation') || article.title.toLowerCase().includes('challenge')) {
                  return '/ict-innovation-challenge.jpg'
                } else if (article.title.toLowerCase().includes('research') || article.title.toLowerCase().includes('development')) {
                  return '/ai-research-center.jpg'
                } else if (article.title.toLowerCase().includes('cybersecurity') || article.title.toLowerCase().includes('security')) {
                  return '/cybersecurity-awareness.jpg'
                } else if (article.title.toLowerCase().includes('5g') || article.title.toLowerCase().includes('network')) {
                  return '/5g-network-zimbabwe.jpg'
                } else {
                  return article.imageUrl || '/placeholder.jpg'
                }
              }

              return (
                <Card key={article.id} className="ui-shadow-elevated hover:scale-[1.01] transition-transform">
                  <Script id={`news-item-jsonld-${article.id}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: article.title, datePublished: article.publishedAt, author: { '@type': 'Person', name: article.author }, articleSection: article.category, mainEntityOfPage: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/news/${article.slug || article.id}` }) }} />
                  <div className="aspect-video relative overflow-hidden rounded-t-lg">
                    <img
                      src={getNewsImage(article)}
                      alt={article.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2">
                      <Badge className={`${getCategoryColor(article.category)} bg-white/90`}>
                        <div className="flex items-center gap-1">
                          {getCategoryIcon(article.category)}
                          {article.category}
                        </div>
                      </Badge>
                    </div>
                  </div>

                  <CardHeader>
                    <CardTitle className="text-lg line-clamp-2">{article.title}</CardTitle>
                    <CardDescription className="line-clamp-3">
                      {article.excerpt ? article.excerpt.replace(/<[^>]*>/g, '').substring(0, 150) + '...' : 'No excerpt available'}
                    </CardDescription>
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
                      <Button variant="outline" className="flex-1 mr-2 bg-transparent" onClick={() => router.push(`/news/${article.slug || article.id}`)}>
                        Read More
                      </Button>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm">
                          <Bookmark className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Share2 className="h-4 w-4" />
                        </Button>
                        {user?.role === "admin" && (
                          <>
                            <Button variant="outline" size="sm" onClick={() => handleEditArticle(article)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Article</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{article.title}"? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteArticle(article.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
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

        {/* Pagination */}
        <div className="flex items-center justify-between mt-8">
          <div className="text-sm text-muted-foreground">Page {page + 1} of {Math.max(1, Math.ceil(filteredNews.filter(a => !a.featured).length / pageSize))}</div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.max(1, Math.ceil(filteredNews.filter(a => !a.featured).length / pageSize)) })
                .slice(Math.max(0, page - 2), Math.min(Math.ceil(filteredNews.filter(a => !a.featured).length / pageSize), page + 3))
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

      {/* Edit Article Dialog */}
      {editing && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Article</DialogTitle>
              <DialogDescription>Update title, content, category, and image</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  value={editing.title}
                  onChange={(e) => setEditing((prev) => (prev ? { ...prev, title: e.target.value } : prev))}
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="edit-excerpt">Excerpt</Label>
                <Textarea
                  id="edit-excerpt"
                  rows={3}
                  value={editing.excerpt}
                  onChange={(e) => setEditing((prev) => (prev ? { ...prev, excerpt: e.target.value } : prev))}
                  placeholder="Brief description of the article"
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="edit-content">Content</Label>
                <Textarea
                  id="edit-content"
                  rows={12}
                  value={editing.content}
                  onChange={(e) => setEditing((prev) => (prev ? { ...prev, content: e.target.value } : prev))}
                  className="w-full font-mono text-sm"
                  placeholder="Enter article content (HTML supported)"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <Select
                    value={editing.category}
                    onValueChange={(value: NewsArticle["category"]) =>
                      setEditing((prev) => (prev ? { ...prev, category: value } : prev))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technology">Technology</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="policy">Policy</SelectItem>
                      <SelectItem value="innovation">Innovation</SelectItem>
                      <SelectItem value="events">Events</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-image">Image URL</Label>
                  <Input
                    id="edit-image"
                    value={editing.imageUrl}
                    onChange={(e) => setEditing((prev) => (prev ? { ...prev, imageUrl: e.target.value } : prev))}
                    placeholder="/path/to/image.jpg"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="w-full sm:w-auto">
                  Cancel
                </Button>
                <Button onClick={submitEdit} className="w-full sm:w-auto">
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
