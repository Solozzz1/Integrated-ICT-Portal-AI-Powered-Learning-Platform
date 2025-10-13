"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RichEditor } from "@/components/news/rich-editor"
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

const mockArticles: NewsArticle[] = []

export default function NewsManagement() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [articles, setArticles] = useState(mockArticles)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editing, setEditing] = useState<NewsArticle | null>(null)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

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
  const [formErrors, setFormErrors] = useState<{ title?: string; content?: string; category?: string; tags?: string; imageUrl?: string }>({})
  const [isUploadingImage, setIsUploadingImage] = useState(false)

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/")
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
            title: n.title,
            excerpt: n.content?.slice(0, 120) || "",
            content: n.content,
            category: n.category,
            author: n.author?.name || n.authorId,
            publishedAt: n.publishedAt || (n.isPublished ? n.createdAt : null),
            createdAt: n.createdAt,
            updatedAt: n.updatedAt,
            status: n.isPublished ? ("published" as const) : ("draft" as const),
            featured: !!n.featured,
            readTime: "",
            views: n.viewCount || 0,
            tags: n.tags || [],
            imageUrl: n.imageUrl || "/placeholder.jpg",
            seoTitle: n.seoTitle,
            seoDescription: n.seoDescription,
          }))
          setArticles(mapped)
        }
      } catch (e) { }
    }
    // init from URL
    const sp = new URLSearchParams(window.location.search)
    const q = sp.get('q') || ''
    const s = sp.get('status') || 'all'
    const c = sp.get('category') || 'all'
    const p = Number(sp.get('page') || '1')
    const l = Number(sp.get('limit') || '10')
    if (q) setSearchTerm(q)
    if (s) setStatusFilter(s)
    if (c) setCategoryFilter(c)
    if (!Number.isNaN(p) && p > 0) setPage(p - 1)
    if (!Number.isNaN(l) && l > 0) setPageSize(l)
    load()
  }, [])

  // sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams()
    if (searchTerm) params.set('q', searchTerm)
    if (statusFilter !== 'all') params.set('status', statusFilter)
    if (categoryFilter !== 'all') params.set('category', categoryFilter)
    params.set('page', String(page + 1))
    params.set('limit', String(pageSize))
    const qs = params.toString()
    const url = qs ? `/admin/news?${qs}` : '/admin/news'
    window.history.replaceState(null, '', url)
  }, [searchTerm, statusFilter, categoryFilter, page, pageSize])

  const handleContentCommand = (cmd: 'bold' | 'italic' | 'underline') => {
    document.execCommand(cmd)
    const editor = document.getElementById('rte-editor') as HTMLDivElement | null
    if (editor) setFormData((prev) => ({ ...prev, content: editor.innerHTML }))
  }

  const handleInsertLink = () => {
    const url = prompt('Enter URL')
    if (!url) return
    document.execCommand('createLink', false, url)
    const editor = document.getElementById('rte-editor') as HTMLDivElement | null
    if (editor) setFormData((prev) => ({ ...prev, content: editor.innerHTML }))
  }

  const handleImageUpload = async (file: File) => {
    setIsUploadingImage(true)
    try {
      const form = new FormData()
      form.append('category', 'news')
      form.append('file', file)
      const res = await fetch('/api/uploads/upload', { method: 'POST', body: form })
      if (!res.ok) throw new Error('upload failed')
      const data = await res.json()
      const url = data.fileUrl || ''
      if (url) {
        document.execCommand('insertImage', false, url)
        const editor = document.getElementById('rte-editor') as HTMLDivElement | null
        if (editor) setFormData((prev) => ({ ...prev, content: editor.innerHTML }))
      }
      toast.success('Image uploaded')
    } catch (e) {
      toast.error('Failed to upload image')
    } finally {
      setIsUploadingImage(false)
    }
  }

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

  const handleCreateArticle = async () => {
    setFormErrors({})

    const errors: { title?: string; content?: string; category?: string; tags?: string; imageUrl?: string } = {}
    if (!formData.title.trim() || formData.title.trim().length < 3) {
      errors.title = "Title must be at least 3 characters"
    }
    if (!formData.content.trim() || formData.content.trim().length < 10) {
      errors.content = "Content must be at least 10 characters"
    }
    if (!formData.category) {
      errors.category = "Please select a category"
    }
    if (formData.imageUrl && !formData.imageUrl.match(/^https?:\/\/.+/)) {
      errors.imageUrl = "Please enter a valid URL"
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          content: formData.content,
          excerpt: formData.excerpt,
          category: formData.category,
          tags: formData.tags.split(",").map(tag => tag.trim()).filter(Boolean),
          imageUrl: formData.imageUrl || undefined,
          isPublished: false,
          featured: formData.featured,
          seoTitle: formData.seoTitle || undefined,
          seoDescription: formData.seoDescription || undefined,
        }),
      })

      if (res.ok) {
        toast.success("Article created successfully")
        const { news } = await res.json()
        const newArticle: NewsArticle = {
          id: news.id,
          title: news.title,
          excerpt: news.excerpt || formData.excerpt,
          content: news.content,
          category: news.category,
          author: user?.name || "Admin",
          publishedAt: null,
          createdAt: news.createdAt,
          updatedAt: news.updatedAt,
          status: "draft",
          featured: !!news.featured,
          readTime: `${Math.ceil(formData.content.split(" ").length / 200)} min read`,
          views: 0,
          tags: news.tags || formData.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          imageUrl: news.imageUrl || formData.imageUrl,
          seoTitle: news.seoTitle || formData.seoTitle,
          seoDescription: news.seoDescription || formData.seoDescription,
        }
        setArticles((prev) => [newArticle, ...prev])
        setIsCreateDialogOpen(false)
        resetForm()
      } else {
        const errorData = await res.json()
        toast.error(errorData.error || "Failed to create article")
        console.error("News creation error:", errorData)
      }
    } catch (error) {
      console.error("Error creating article:", error)
      toast.error("Failed to create article")
    }
  }

  const handlePublishArticle = (articleId: string) => {
    const run = async () => {
      const res = await fetch("/api/news", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: articleId, action: "publish" }),
      })
      if (res.ok) toast.success("Article published"); else toast.error("Failed to publish")
      setArticles((prev) =>
        prev.map((article) =>
          article.id === articleId
            ? { ...article, status: "published" as const, publishedAt: new Date().toISOString() }
            : article,
        ),
      )
    }
    run()
  }

  const handleArchiveArticle = (articleId: string) => {
    const run = async () => {
      const res = await fetch("/api/news", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: articleId, action: "archive" }),
      })
      if (res.ok) toast.success("Article archived"); else toast.error("Failed to archive")
      setArticles((prev) =>
        prev.map((article) => (article.id === articleId ? { ...article, status: "archived" as const } : article)),
      )
    }
    run()
  }

  const handleDeleteArticle = (articleId: string) => {
    const previous = articles
    setArticles((prev) => prev.filter((article) => article.id !== articleId))
    const run = async () => {
      const res = await fetch("/api/news", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: articleId }),
      })
      if (res.ok) toast.success("Article deleted")
      else {
        toast.error("Failed to delete article")
        setArticles(previous)
      }
    }
    run()
  }

  const handleEditArticle = (article: NewsArticle) => {
    setEditing({ ...article })
    setIsEditDialogOpen(true)
  }

  const submitEdit = async () => {
    if (!editing) return
    const res = await fetch("/api/news", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        title: editing.title,
        content: editing.content,
        category: editing.category,
        tags: editing.tags,
        imageUrl: editing.imageUrl,
        featured: editing.featured,
        seoTitle: editing.seoTitle,
        seoDescription: editing.seoDescription,
      }),
    })
    if (res.ok) {
      toast.success("Article updated")
      setArticles((prev) => prev.map((a) => (a.id === editing.id ? editing : a)))
      setIsEditDialogOpen(false)
      setEditing(null)
    } else {
      toast.error("Failed to update article")
    }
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
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm border">
                <img
                  src="/zimbabwe-coat-of-arms.jpg"
                  alt="Zimbabwe Coat of Arms"
                  className="h-8 w-8 object-contain"
                />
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
                    {formErrors.title && <p className="text-xs text-red-600 mt-1">{formErrors.title}</p>}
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
                    <Label>Article Content</Label>
                    <p className="text-sm text-muted-foreground mb-2">
                      Use the formatting toolbar to style your content. Click "Upload Image" to add images directly into your article.
                    </p>
                    <div className="mt-2">
                      <RichEditor
                        value={formData.content}
                        onChange={(html) => setFormData((prev) => ({ ...prev, content: html }))}
                        onImageUpload={async (file) => {
                          console.log('News form image upload triggered:', file);
                          try {
                            const form = new FormData();
                            form.append('category', 'news');
                            form.append('file', file);
                            console.log('Uploading to /api/uploads/upload...');
                            const res = await fetch('/api/uploads/upload', { method: 'POST', body: form });
                            console.log('Upload response:', res.status, res.ok);
                            if (!res.ok) {
                              const errorData = await res.json();
                              console.error('Upload error response:', errorData);
                              toast.error(errorData.error || 'Image upload failed');
                              return;
                            }
                            const data = await res.json();
                            console.log('Upload success:', data);
                            toast.success('Image uploaded successfully');
                            return data.fileUrl as string;
                          } catch (error) {
                            console.error('Image upload error:', error);
                            toast.error('Failed to upload image');
                            return;
                          }
                        }}
                      />
                    </div>
                    {formErrors.content && <p className="text-xs text-red-600 mt-1">{formErrors.content}</p>}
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
                      {formErrors.category && <p className="text-xs text-red-600 mt-1">{formErrors.category}</p>}
                    </div>

                    <div>
                      <Label htmlFor="imageUrl">Featured Image</Label>
                      <div className="space-y-2">
                        <Input
                          id="imageUrl"
                          value={formData.imageUrl}
                          onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
                          placeholder="https://example.com/image.jpg or upload a file"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;

                              try {
                                const form = new FormData();
                                form.append('category', 'news');
                                form.append('file', file);
                                const res = await fetch('/api/uploads/upload', { method: 'POST', body: form });
                                if (!res.ok) {
                                  const errorData = await res.json();
                                  toast.error(errorData.error || 'Image upload failed');
                                  return;
                                }
                                const data = await res.json();
                                setFormData((prev) => ({ ...prev, imageUrl: data.fileUrl }));
                                toast.success('Featured image uploaded successfully');
                              } catch (error) {
                                console.error('Image upload error:', error);
                                toast.error('Failed to upload image');
                              }
                            }}
                            className="hidden"
                            id="featured-image-upload"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => document.getElementById('featured-image-upload')?.click()}
                          >
                            <ImageIcon className="h-4 w-4 mr-2" />
                            Upload Image
                          </Button>
                        </div>
                        {formData.imageUrl && (
                          <div className="mt-2">
                            <img
                              src={formData.imageUrl}
                              alt="Featured image preview"
                              className="w-32 h-20 object-cover rounded border"
                            />
                          </div>
                        )}
                      </div>
                      {formErrors.imageUrl && <p className="text-xs text-red-600 mt-1">{formErrors.imageUrl}</p>}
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
              {selectedIds.length > 0 && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={async () => {
                      await Promise.all(selectedIds.map(id => fetch('/api/news', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'publish' }) })))
                      setArticles((prev) => prev.map(a => selectedIds.includes(a.id) ? { ...a, status: 'published', publishedAt: new Date().toISOString() } : a))
                      setSelectedIds([])
                      toast.success('Published selected')
                    }}
                  >
                    Publish Selected
                  </Button>
                  <Button
                    variant="outline"
                    onClick={async () => {
                      await Promise.all(selectedIds.map(id => fetch('/api/news', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'archive' }) })))
                      setArticles((prev) => prev.map(a => selectedIds.includes(a.id) ? { ...a, status: 'archived' } : a))
                      setSelectedIds([])
                      toast.success('Archived selected')
                    }}
                  >
                    Archive Selected
                  </Button>
                </div>
              )}
            </div>

            {/* Articles Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <input type="checkbox" onChange={(e) => setSelectedIds(e.target.checked ? filteredArticles.map(a => a.id) : [])} checked={selectedIds.length > 0 && selectedIds.length === filteredArticles.length} />
                    </TableHead>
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
                        <input type="checkbox" checked={selectedIds.includes(article.id)} onChange={(e) => setSelectedIds((prev) => e.target.checked ? [...new Set([...prev, article.id])] : prev.filter(id => id !== article.id))} />
                      </TableCell>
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
                          <Button variant="ghost" size="sm" onClick={() => handleEditArticle(article)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleToggleFeatured(article.id)}>
                            <Star className={`h-4 w-4 ${article.featured ? "text-yellow-500 fill-current" : ""}`} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => article.status === 'draft' ? handlePublishArticle(article.id) : handleArchiveArticle(article.id)}
                            title={article.status === 'draft' ? 'Publish' : 'Archive'}
                          >
                            {article.status === 'draft' ? <Send className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title={article.featured ? 'Unmark Featured' : 'Mark Featured'}
                            onClick={async () => {
                              const res = await fetch('/api/news', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: article.id, featured: !article.featured }) })
                              if (res.ok) {
                                setArticles((prev) => prev.map((a) => a.id === article.id ? { ...a, featured: !a.featured } : a))
                                toast.success('Updated featured')
                              } else toast.error('Failed to update featured')
                            }}
                          >
                            <Star className={`h-4 w-4 ${article.featured ? 'text-yellow-500 fill-current' : ''}`} />
                          </Button>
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
          <div className="flex items-center justify-between px-6 pb-6">
            <div className="text-sm text-muted-foreground">
              Page {page + 1} of {Math.max(1, Math.ceil(filteredArticles.length / pageSize))}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.max(1, Math.ceil(filteredArticles.length / pageSize)) })
                  .slice(Math.max(0, page - 2), Math.min(Math.ceil(filteredArticles.length / pageSize), page + 3))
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
                  <SelectItem value="10">10 / page</SelectItem>
                  <SelectItem value="20">20 / page</SelectItem>
                  <SelectItem value="50">50 / page</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>
      </div>
      {/* Edit Article Dialog */}
      {editing && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Edit Article</DialogTitle>
              <DialogDescription>Update title, content, category, image, featured and SEO</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  value={editing.title}
                  onChange={(e) => setEditing((prev) => (prev ? { ...prev, title: e.target.value } : prev))}
                />
              </div>
              <div>
                <Label htmlFor="edit-content">Content</Label>
                <RichEditor
                  value={editing.content}
                  onChange={(html) => setEditing((prev) => (prev ? { ...prev, content: html } : prev))}
                  onImageUpload={async (file) => {
                    const form = new FormData();
                    form.append('category', 'news');
                    form.append('file', file);
                    const res = await fetch('/api/uploads/upload', { method: 'POST', body: form });
                    if (!res.ok) { toast.error('Image upload failed'); return; }
                    const data = await res.json();
                    return data.fileUrl as string;
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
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
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-tags">Tags (comma-separated)</Label>
                <Input
                  id="edit-tags"
                  value={editing.tags.join(", ")}
                  onChange={(e) => setEditing((prev) => (prev ? { ...prev, tags: e.target.value.split(",").map(tag => tag.trim()).filter(Boolean) } : prev))}
                  placeholder="technology, innovation, zimbabwe"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Featured</Label>
                  <div className="mt-2">
                    <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing((prev) => prev ? { ...prev, featured: e.target.checked } : prev)} />
                  </div>
                </div>
                <div>
                  <Label>SEO Title</Label>
                  <Input value={editing.seoTitle || ''} onChange={(e) => setEditing((prev) => prev ? { ...prev, seoTitle: e.target.value } : prev)} maxLength={60} />
                </div>
                <div className="col-span-2">
                  <Label>SEO Description</Label>
                  <Textarea rows={3} value={editing.seoDescription || ''} onChange={(e) => setEditing((prev) => prev ? { ...prev, seoDescription: e.target.value } : prev)} maxLength={160} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={submitEdit}>
                  <Save className="mr-2 h-4 w-4" /> Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
