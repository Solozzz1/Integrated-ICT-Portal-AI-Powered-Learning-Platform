"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
  Newspaper,
  Plus,
  Edit,
  Trash2,
  Search,
  Eye,
  Calendar,
  TrendingUp,
  FileText,
  ImageIcon,
  Save,
  Send,
  Archive,
  Star,
  Globe,
  Zap,
  Users,
} from "lucide-react"

interface NewsArticle {
  id: string
  title: string
  excerpt: string
  content: string
  category: "technology" | "education" | "policy" | "innovation" | "events"
  author: string
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  status: "draft" | "published" | "archived"
  featured: boolean
  readTime: string
  views: number
  tags: string[]
  imageUrl: string
  seoTitle?: string
  seoDescription?: string
}

const mockArticles: NewsArticle[] = [
  {
    id: "1",
    title: "Zimbabwe Launches National Digital Transformation Strategy 2024",
    excerpt:
      "Government unveils comprehensive plan to accelerate digital adoption across all sectors, targeting 80% digital literacy by 2030.",
    content: "The Government of Zimbabwe has officially launched its National Digital Transformation Strategy 2024...",
    category: "policy",
    author: "Ministry of ICT",
    publishedAt: "2024-01-15T10:00:00Z",
    createdAt: "2024-01-14T09:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
    status: "published",
    featured: true,
    readTime: "5 min read",
    views: 2847,
    tags: ["digital transformation", "policy", "government", "2030 vision"],
    imageUrl: "/digital-transformation-zimbabwe.jpg",
    seoTitle: "Zimbabwe Digital Transformation Strategy 2024 - ICT Portal",
    seoDescription:
      "Learn about Zimbabwe's comprehensive digital transformation strategy targeting 80% digital literacy by 2030.",
  },
  {
    id: "2",
    title: "New AI Research Center Opens at University of Zimbabwe",
    excerpt:
      "State-of-the-art facility will focus on developing AI solutions for agriculture, healthcare, and education sectors.",
    content: "The University of Zimbabwe has inaugurated a cutting-edge Artificial Intelligence Research Center...",
    category: "innovation",
    author: "Dr. Sarah Mukamuri",
    publishedAt: "2024-01-12T14:30:00Z",
    createdAt: "2024-01-11T11:00:00Z",
    updatedAt: "2024-01-12T14:30:00Z",
    status: "published",
    featured: true,
    readTime: "4 min read",
    views: 1923,
    tags: ["AI", "research", "university", "innovation"],
    imageUrl: "/ai-research-center.jpg",
  },
  {
    id: "3",
    title: "Cybersecurity Best Practices for Small Businesses",
    excerpt: "Essential security measures every small business should implement to protect against cyber threats.",
    content: "As Zimbabwe's digital economy grows, small businesses face increasing cybersecurity challenges...",
    category: "technology",
    author: "Cybersecurity Team",
    publishedAt: null,
    createdAt: "2024-01-16T08:00:00Z",
    updatedAt: "2024-01-16T16:30:00Z",
    status: "draft",
    featured: false,
    readTime: "6 min read",
    views: 0,
    tags: ["cybersecurity", "small business", "best practices"],
    imageUrl: "/cybersecurity-business.jpg",
  },
]

export default function NewsManagement() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [articles, setArticles] = useState(mockArticles)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  // Form state for creating/editing articles
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "technology" as NewsArticle["category"],
    tags: "",
    imageUrl: "",
    featured: false,
    seoTitle: "",
    seoDescription: "",
  })

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/")
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading News Management...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Newspaper className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
          <Button onClick={() => router.push("/")} className="mt-4">
            Return to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.author.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || article.status === statusFilter
    const matchesCategory = categoryFilter === "all" || article.category === categoryFilter
    return matchesSearch && matchesStatus && matchesCategory
  })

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published":
        return "bg-green-100 text-green-800"
      case "draft":
        return "bg-yellow-100 text-yellow-800"
      case "archived":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleCreateArticle = () => {
    const newArticle: NewsArticle = {
      id: Date.now().toString(),
      title: formData.title,
      excerpt: formData.excerpt,
      content: formData.content,
      category: formData.category,
      author: user?.name || "Admin",
      publishedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: "draft",
      featured: formData.featured,
      readTime: `${Math.ceil(formData.content.split(" ").length / 200)} min read`,
      views: 0,
      tags: formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      imageUrl: formData.imageUrl,
      seoTitle: formData.seoTitle,
      seoDescription: formData.seoDescription,
    }

    setArticles((prev) => [newArticle, ...prev])
    setIsCreateDialogOpen(false)
    resetForm()
  }

  const handlePublishArticle = (articleId: string) => {
    setArticles((prev) =>
      prev.map((article) =>
        article.id === articleId
          ? { ...article, status: "published" as const, publishedAt: new Date().toISOString() }
          : article,
      ),
    )
  }

  const handleArchiveArticle = (articleId: string) => {
    setArticles((prev) =>
      prev.map((article) => (article.id === articleId ? { ...article, status: "archived" as const } : article)),
    )
  }

  const handleDeleteArticle = (articleId: string) => {
    setArticles((prev) => prev.filter((article) => article.id !== articleId))
  }

  const handleToggleFeatured = (articleId: string) => {
    setArticles((prev) =>
      prev.map((article) => (article.id === articleId ? { ...article, featured: !article.featured } : article)),
    )
  }

  const resetForm = () => {
    setFormData({
      title: "",
      excerpt: "",
      content: "",
      category: "technology",
      tags: "",
      imageUrl: "",
      featured: false,
      seoTitle: "",
      seoDescription: "",
    })
  }

  const stats = {
    total: articles.length,
    published: articles.filter((a) => a.status === "published").length,
    drafts: articles.filter((a) => a.status === "draft").length,
    featured: articles.filter((a) => a.featured).length,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push("/admin")}>
              ← Back to Admin
            </Button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Newspaper className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">News Management</h1>
                <p className="text-xs text-muted-foreground">Create and manage news articles</p>
              </div>
            </div>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Article
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Article</DialogTitle>
                <DialogDescription>Create a new news article with rich content and SEO optimization.</DialogDescription>
              </DialogHeader>

              <Tabs defaultValue="content" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="content">Content</TabsTrigger>
                  <TabsTrigger value="settings">Settings</TabsTrigger>
                  <TabsTrigger value="seo">SEO</TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="space-y-4">
                  <div>
                    <Label htmlFor="title">Article Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter article title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="excerpt">Excerpt</Label>
                    <Textarea
                      id="excerpt"
                      value={formData.excerpt}
                      onChange={(e) => setFormData((prev) => ({ ...prev, excerpt: e.target.value }))}
                      placeholder="Brief description of the article"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="content">Article Content</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
                      placeholder="Write your article content here..."
                      rows={12}
                      className="font-mono"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Rich text editor coming soon. For now, use Markdown formatting.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="settings" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value: NewsArticle["category"]) =>
                          setFormData((prev) => ({ ...prev, category: value }))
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
                      <Label htmlFor="imageUrl">Featured Image URL</Label>
                      <Input
                        id="imageUrl"
                        value={formData.imageUrl}
                        onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      value={formData.tags}
                      onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
                      placeholder="technology, innovation, zimbabwe"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={formData.featured}
                      onChange={(e) => setFormData((prev) => ({ ...prev, featured: e.target.checked }))}
                      className="rounded"
                    />
                    <Label htmlFor="featured">Mark as featured article</Label>
                  </div>
                </TabsContent>

                <TabsContent value="seo" className="space-y-4">
                  <div>
                    <Label htmlFor="seoTitle">SEO Title</Label>
                    <Input
                      id="seoTitle"
                      value={formData.seoTitle}
                      onChange={(e) => setFormData((prev) => ({ ...prev, seoTitle: e.target.value }))}
                      placeholder="SEO optimized title (60 characters max)"
                      maxLength={60}
                    />
                    <p className="text-xs text-muted-foreground mt-1">{formData.seoTitle.length}/60 characters</p>
                  </div>

                  <div>
                    <Label htmlFor="seoDescription">SEO Description</Label>
                    <Textarea
                      id="seoDescription"
                      value={formData.seoDescription}
                      onChange={(e) => setFormData((prev) => ({ ...prev, seoDescription: e.target.value }))}
                      placeholder="SEO meta description (160 characters max)"
                      maxLength={160}
                      rows={3}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {formData.seoDescription.length}/160 characters
                    </p>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateArticle} disabled={!formData.title || !formData.content}>
                  <Save className="mr-2 h-4 w-4" />
                  Save as Draft
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Articles</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Published</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.published}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Drafts</CardTitle>
              <Edit className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.drafts}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Featured</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.featured}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Article Management</CardTitle>
            <CardDescription>Manage all news articles and announcements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search articles by title, content, or author..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="policy">Policy</SelectItem>
                  <SelectItem value="innovation">Innovation</SelectItem>
                  <SelectItem value="events">Events</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Articles Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Article</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredArticles.map((article) => (
                    <TableRow key={article.id}>
                      <TableCell>
                        <div className="flex items-start gap-3">
                          {article.imageUrl && (
                            <Image
                              src={article.imageUrl || "/placeholder.svg"}
                              alt={article.title}
                              width={48}
                              height={48}
                              className="w-12 h-12 rounded object-cover"
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <div className="font-medium line-clamp-1">{article.title}</div>
                              {article.featured && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
                            </div>
                            <div className="text-sm text-muted-foreground line-clamp-2 mt-1">{article.excerpt}</div>
                            <div className="flex items-center gap-2 mt-1">
                              {article.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getCategoryColor(article.category)}>
                          <div className="flex items-center gap-1">
                            {getCategoryIcon(article.category)}
                            {article.category}
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(article.status)}>{article.status}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{article.author}</TableCell>
                      <TableCell className="text-sm">{new Date(article.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {article.views.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleToggleFeatured(article.id)}>
                            <Star className={`h-4 w-4 ${article.featured ? "text-yellow-500 fill-current" : ""}`} />
                          </Button>
                          {article.status === "draft" && (
                            <Button variant="ghost" size="sm" onClick={() => handlePublishArticle(article.id)}>
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          {article.status === "published" && (
                            <Button variant="ghost" size="sm" onClick={() => handleArchiveArticle(article.id)}>
                              <Archive className="h-4 w-4" />
                            </Button>
                          )}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm">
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
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredArticles.length === 0 && (
              <div className="text-center py-12">
                <Newspaper className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No articles found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search terms or filters, or create a new article.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
