"use client"

import type React from "react"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
  BookOpen,
  Shield,
  Plus,
  Edit,
  Trash2,
  Search,
  Download,
  Eye,
  FileText,
  Video,
  ImageIcon,
  Link,
  User,
} from "lucide-react"

interface Resource {
  id: string
  title: string
  description: string
  category: string
  type: "pdf" | "video" | "link" | "image" | "document"
  fileUrl: string
  uploadedBy: string
  uploadedAt: string
  downloads: number
  status: "published" | "draft" | "review"
  tags: string[]
}

const mockResources: Resource[] = []

export default function ResourceManagement() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [resources, setResources] = useState(mockResources)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadForm, setUploadForm] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
  })
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file")
  const [videoUrl, setVideoUrl] = useState("")
  const [uploadErrors, setUploadErrors] = useState<{ title?: string; description?: string; category?: string; tags?: string }>({})
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Resource | null>(null)
  const [editDraft, setEditDraft] = useState<Resource | null>(null)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(12)

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/")
    }
  }, [user, isLoading, router])

  const loadResources = async (params?: { q?: string; category?: string; status?: string; type?: string; limit?: number; offset?: number }) => {
    const query = new URLSearchParams()
    if (params?.q) query.set("q", params.q)
    if (params?.category && params.category !== "all") query.set("category", params.category)
    if (params?.status && params.status !== "all") query.set("status", params.status)
    if (params?.type && params.type !== "all") query.set("type", params.type)
    query.set("limit", String(params?.limit ?? pageSize))
    query.set("offset", String(params?.offset ?? page * pageSize))
    const url = `/api/resources${query.toString() ? `?${query.toString()}` : ""}`
    const res = await fetch(url)
    if (!res.ok) return
    const data = await res.json()
    const mapped: Resource[] = (data.resources || []).map((r: any) => ({
      id: r.id,
      title: r.title,
      description: r.description || "",
      category: r.category,
      type: r.fileType?.includes("pdf") ? "pdf" : r.fileType?.includes("video") ? "video" : r.fileType?.includes("image") ? "image" : r.fileType?.includes("http") ? "link" : "document",
      fileUrl: r.fileUrl,
      uploadedBy: r.uploadedById,
      uploadedAt: r.uploadedAt,
      downloads: r.downloads || 0,
      status: r.status,
      tags: r.tags || [],
    }))
    setResources(mapped)
    setTotal(data.total || 0)
  }

  // sync URL from state
  useEffect(() => {
    const params = new URLSearchParams()
    if (searchTerm) params.set('q', searchTerm)
    if (categoryFilter !== 'all') params.set('category', categoryFilter)
    if (statusFilter !== 'all') params.set('status', statusFilter)
    if (typeFilter !== 'all') params.set('type', typeFilter)
    params.set('page', String(page + 1))
    params.set('limit', String(pageSize))
    const qs = params.toString()
    const url = qs ? `/admin/resources?${qs}` : `/admin/resources`
    window.history.replaceState(null, '', url)
  }, [searchTerm, categoryFilter, statusFilter, typeFilter, page, pageSize])

  useEffect(() => {
    loadResources()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced server-side search and filtering
  useEffect(() => {
    const t = setTimeout(() => {
      loadResources({ q: searchTerm, category: categoryFilter, status: statusFilter, type: typeFilter, offset: page * pageSize, limit: pageSize })
    }, 350)
    return () => clearTimeout(t)
  }, [searchTerm, categoryFilter, statusFilter, typeFilter, page])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading Resource Management...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
          <Button onClick={() => router.push("/")} className="mt-4">
            Return to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const filteredResources = resources

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pdf":
      case "document":
        return <FileText className="h-4 w-4" />
      case "video":
        return <Video className="h-4 w-4" />
      case "image":
        return <ImageIcon className="h-4 w-4" />
      case "link":
        return <Link className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published":
        return "bg-green-100 text-green-800"
      case "draft":
        return "bg-yellow-100 text-yellow-800"
      case "review":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      // Auto-fill title from filename
      const fileName = file.name.split(".")[0]
      setUploadForm((prev) => ({
        ...prev,
        title: prev.title || fileName.replace(/[-_]/g, " "),
      }))
    }
  }

  const handleUploadSubmit = async () => {
    setUploadErrors({})

    const errors: { title?: string; description?: string; category?: string; tags?: string } = {}
    if (!uploadForm.title.trim() || uploadForm.title.trim().length < 3) {
      errors.title = "Title must be at least 3 characters"
    }
    if (!uploadForm.description.trim() || uploadForm.description.trim().length < 10) {
      errors.description = "Description must be at least 10 characters"
    }
    if (!uploadForm.category) {
      errors.category = "Please select a category"
    }
    if (uploadMode === "url") {
      try {
        const u = new URL(videoUrl)
        if (!u.protocol.startsWith("http")) throw new Error()
      } catch {
        errors.tags = "Enter a valid video URL"
      }
    }
    if (Object.keys(errors).length > 0) {
      setUploadErrors(errors)
      return
    }
    // URL mode: create resource directly
    if (uploadMode === "url") {
      try {
        const tags = uploadForm.tags.split(",").map((t) => t.trim()).filter(Boolean)
        const res = await fetch("/api/resources", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: uploadForm.title,
            description: uploadForm.description,
            category: uploadForm.category,
            fileUrl: videoUrl,
            fileType: "video/url",
            tags,
            status: "draft",
          }),
        })
        if (!res.ok) throw new Error((await res.json()).error || "Failed to create resource")
        const { resource } = await res.json()
        const mapped: Resource = {
          id: resource.id,
          title: resource.title,
          description: resource.description || "",
          category: resource.category,
          type: "video",
          fileUrl: resource.fileUrl,
          uploadedBy: user?.name || "Admin",
          uploadedAt: resource.uploadedAt,
          downloads: 0,
          status: resource.status,
          tags,
        }
        setResources((prev) => [mapped, ...prev])
        toast.success("Video resource added successfully!")
        setIsUploadDialogOpen(false)
        setSelectedFile(null)
        setVideoUrl("")
        setUploadForm({ title: "", description: "", category: "", tags: "" })
        return
      } catch (err) {
        console.error('Resource (URL) error:', err)
        toast.error(err instanceof Error ? err.message : "Failed to add resource")
        return
      }
    }

    // File mode: upload then create resource
    if (!selectedFile) {
      toast.error("Please select a file")
      return
    }
    const fileType = selectedFile.type || "document"
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('category', 'resources')
      toast.info("Uploading file...")
      const uploadRes = await fetch("/api/uploads/upload", { method: "POST", body: formData })
      if (!uploadRes.ok) throw new Error((await uploadRes.json()).error || "File upload failed")
      const uploadData = await uploadRes.json()
      const fileUrl = uploadData.fileUrl
      const tags = uploadForm.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      toast.info("Creating resource record...")
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: uploadForm.title,
          description: uploadForm.description,
          category: uploadForm.category,
          fileUrl,
          fileType,
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
          tags,
          status: "draft",
        }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "Failed to create resource")
      const { resource } = await res.json()
      const mapped: Resource = {
        id: resource.id,
        title: resource.title,
        description: resource.description || "",
        category: resource.category,
        type: fileType.includes("pdf") ? "pdf" : fileType.includes("video") ? "video" : fileType.includes("image") ? "image" : "document",
        fileUrl: resource.fileUrl,
        uploadedBy: user?.name || "Admin",
        uploadedAt: resource.uploadedAt,
        downloads: 0,
        status: resource.status,
        tags,
      }
      setResources((prev) => [mapped, ...prev])
      toast.success("Resource uploaded successfully!")
      setIsUploadDialogOpen(false)
      setSelectedFile(null)
      setUploadForm({ title: "", description: "", category: "", tags: "" })
    } catch (err) {
      console.error('Resource upload error:', err)
      toast.error(err instanceof Error ? err.message : "Failed to upload resource")
    }
  }

  const handleStatusChange = async (resourceId: string, newStatus: "published" | "draft" | "review") => {
    const previous = resources
    setResources((prev) => prev.map((r) => (r.id === resourceId ? { ...r, status: newStatus } : r)))
    try {
      const res = await fetch("/api/resources", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: resourceId, status: newStatus }),
      })
      if (!res.ok) throw new Error()
      toast.success("Status updated")
    } catch (e) {
      toast.error("Failed to update status")
      setResources(previous)
    }
  }

  const handleDelete = async (resourceId: string) => {
    const previous = resources
    setResources((prev) => prev.filter((r) => r.id !== resourceId))
    try {
      const res = await fetch("/api/resources", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: resourceId }),
      })
      if (!res.ok) throw new Error()
      toast.success("Resource deleted")
    } catch (e) {
      toast.error("Failed to delete resource")
      setResources(previous)
    }
  }

  const categories = Array.from(new Set(resources.map((r) => r.category)))

  return (
    <>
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
                  <h1 className="text-xl font-bold text-foreground">Resource Management</h1>
                  <p className="text-xs text-muted-foreground">Manage learning resources and materials</p>
                </div>
              </div>
            </div>
            <Badge variant="outline" className="text-red-600 border-red-200">
              <Shield className="mr-1 h-3 w-3" />
              Administrator
            </Badge>
          </div>
        </header>

        <div className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Resources</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{resources.length}</div>
                <p className="text-xs text-muted-foreground">
                  {resources.filter((r) => r.status === "published").length} published
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Downloads</CardTitle>
                <Download className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {resources.reduce((sum, r) => sum + r.downloads, 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">All time downloads</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{resources.filter((r) => r.status === "review").length}</div>
                <p className="text-xs text-muted-foreground">Awaiting approval</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{categories.length}</div>
                <p className="text-xs text-muted-foreground">Resource categories</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Learning Resources</CardTitle>
                  <CardDescription>Upload, manage, and organize educational materials</CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    const header = [
                      'id', 'title', 'description', 'category', 'type', 'fileUrl', 'uploadedBy', 'uploadedAt', 'downloads', 'status', 'tags'
                    ]
                    const rows = resources.map(r => [
                      r.id,
                      r.title.replace(/\n|\r|\t/g, ' '),
                      (r.description || '').replace(/\n|\r|\t/g, ' '),
                      r.category,
                      r.type,
                      r.fileUrl,
                      r.uploadedBy,
                      r.uploadedAt,
                      String(r.downloads),
                      r.status,
                      r.tags.join('|')
                    ])
                    const csv = [header, ...rows]
                      .map(cols => cols.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
                      .join('\n')
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = 'resources.csv'
                    a.click()
                    URL.revokeObjectURL(url)
                  }}
                >
                  Export CSV
                </Button>
                <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Upload Resource
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Upload New Resource</DialogTitle>
                      <DialogDescription>Add a new learning resource to the portal</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Upload Mode</Label>
                        <div className="mt-2 flex gap-2">
                          <Button type="button" variant={uploadMode === 'file' ? 'default' : 'outline'} onClick={() => setUploadMode('file')}>File</Button>
                          <Button type="button" variant={uploadMode === 'url' ? 'default' : 'outline'} onClick={() => setUploadMode('url')}>Video URL</Button>
                        </div>
                      </div>
                      {uploadMode === 'file' ? (
                        <div>
                          <Label htmlFor="file">File Upload</Label>
                          <p className="text-xs text-muted-foreground mb-2">
                            Supported: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, MP4, AVI, MOV, WEBM, JPG, PNG, GIF, WEBP, CSV, TXT (max 10MB, videos 50MB)
                          </p>
                          <Input
                            id="file"
                            type="file"
                            onChange={handleFileUpload}
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp4,.avi,.mov,.webm,.jpg,.jpeg,.png,.gif,.webp,.csv,.txt"
                          />
                          {selectedFile && (
                            <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded flex items-center gap-2">
                              {selectedFile.type.startsWith('video/') ? (
                                <Video className="h-5 w-5 text-blue-600" />
                              ) : selectedFile.type.startsWith('image/') ? (
                                <ImageIcon className="h-5 w-5 text-blue-600" />
                              ) : selectedFile.type.includes('pdf') ? (
                                <FileText className="h-5 w-5 text-red-600" />
                              ) : (
                                <FileText className="h-5 w-5 text-gray-600" />
                              )}
                              <div className="flex-1">
                                <p className="text-sm font-medium">{selectedFile.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • {selectedFile.type || 'Unknown type'}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>
                          <Label htmlFor="videoUrl">Video URL</Label>
                          <Input id="videoUrl" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://... (YouTube, Vimeo, MP4 link)" />
                          <p className="text-xs text-muted-foreground mt-1">Provide a direct MP4 link or a streaming URL.</p>
                        </div>
                      )}
                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={uploadForm.title}
                          onChange={(e) => setUploadForm((prev) => ({ ...prev, title: e.target.value }))}
                          placeholder="Enter resource title"
                        />
                        {uploadErrors.title && <p className="text-xs text-red-600 mt-1">{uploadErrors.title}</p>}
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={uploadForm.description}
                          onChange={(e) => setUploadForm((prev) => ({ ...prev, description: e.target.value }))}
                          placeholder="Describe the resource content and learning objectives"
                          rows={3}
                        />
                        {uploadErrors.description && <p className="text-xs text-red-600 mt-1">{uploadErrors.description}</p>}
                      </div>
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select
                          value={uploadForm.category}
                          onValueChange={(value) => setUploadForm((prev) => ({ ...prev, category: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Programming">Programming</SelectItem>
                            <SelectItem value="Cybersecurity">Cybersecurity</SelectItem>
                            <SelectItem value="Web Development">Web Development</SelectItem>
                            <SelectItem value="Database">Database</SelectItem>
                            <SelectItem value="Networking">Networking</SelectItem>
                            <SelectItem value="AI/ML">AI/ML</SelectItem>
                            <SelectItem value="Mobile Development">Mobile Development</SelectItem>
                            <SelectItem value="Cloud Computing">Cloud Computing</SelectItem>
                          </SelectContent>
                        </Select>
                        {uploadErrors.category && <p className="text-xs text-red-600 mt-1">{uploadErrors.category}</p>}
                      </div>
                      <div>
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input
                          id="tags"
                          value={uploadForm.tags}
                          onChange={(e) => setUploadForm((prev) => ({ ...prev, tags: e.target.value }))}
                          placeholder="e.g., python, beginner, tutorial"
                        />
                        {uploadErrors.tags && <p className="text-xs text-red-600 mt-1">{uploadErrors.tags}</p>}
                      </div>
                      <div className="flex gap-2 pt-4">
                        <Button onClick={handleUploadSubmit} className="flex-1">
                          Upload Resource
                        </Button>
                        <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search resources by title, description, or tags..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="review">Review</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="link">Link</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Resources Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Resource</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Uploaded</TableHead>
                      <TableHead>Downloads</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredResources.map((resource) => (
                      <TableRow key={resource.id}>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{resource.title}</div>
                            <div className="text-sm text-muted-foreground line-clamp-2">{resource.description}</div>
                            <div className="flex gap-1">
                              {resource.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {resource.tags.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{resource.tags.length - 3}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{resource.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getTypeIcon(resource.type)}
                            <span className="capitalize">{resource.type}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={resource.status}
                            onValueChange={(value: "published" | "draft" | "review") =>
                              handleStatusChange(resource.id, value)
                            }
                          >
                            <SelectTrigger className="w-32">
                              <Badge className={getStatusColor(resource.status)}>{resource.status}</Badge>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="draft">Draft</SelectItem>
                              <SelectItem value="review">Review</SelectItem>
                              <SelectItem value="published">Published</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-sm">
                          <div className="flex items-center gap-2">
                            <User className="h-3 w-3" />
                            <div>
                              <div>{resource.uploadedBy}</div>
                              <div className="text-muted-foreground">
                                {new Date(resource.uploadedAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Download className="h-4 w-4 text-muted-foreground" />
                            <span>{resource.downloads}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => { setEditing(resource); setEditDraft(resource); setIsEditDialogOpen(true) }}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Resource</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{resource.title}"? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(resource.id)}>Delete</AlertDialogAction>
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
            </CardContent>
            <div className="flex items-center justify-between px-6 pb-6">
              <div className="text-sm text-muted-foreground">
                Page {page + 1} of {Math.max(1, Math.ceil(total / pageSize))} · {total.toLocaleString()} items · {pageSize} / page
              </div>
              <div className="flex items-center gap-2">
                <Select value={String(pageSize)} onValueChange={(v) => { const n = Number(v); setPageSize(n); setPage(0); }}>
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 / page</SelectItem>
                    <SelectItem value="12">12 / page</SelectItem>
                    <SelectItem value="20">20 / page</SelectItem>
                    <SelectItem value="50">50 / page</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-1">
                  <span className="text-sm">Jump to</span>
                  <Input
                    className="w-16 h-8"
                    type="number"
                    min={1}
                    max={Math.max(1, Math.ceil(total / pageSize))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const target = Number((e.target as HTMLInputElement).value)
                        if (!Number.isNaN(target)) setPage(Math.max(0, Math.min(target - 1, Math.ceil(total / pageSize) - 1)))
                      }
                    }}
                  />
                </div>
                <Select onValueChange={(v) => loadResources({ q: searchTerm, category: categoryFilter, status: statusFilter, type: typeFilter, offset: page * pageSize, limit: pageSize } as any)}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="downloads">Most Downloads</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.max(1, Math.ceil(total / pageSize)) })
                    .slice(Math.max(0, page - 2), Math.min(Math.ceil(total / pageSize), page + 3))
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
                <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>Previous</Button>
                <Button variant="outline" size="sm" disabled={(page + 1) * pageSize >= total} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
      {
        editing && editDraft && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit Resource</DialogTitle>
                <DialogDescription>Update title, description, category, tags and file details</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="edit-title">Title</Label>
                  <Input id="edit-title" value={editDraft?.title ?? ""} onChange={(e) => setEditDraft((prev) => prev ? { ...prev, title: e.target.value } : prev)} />
                </div>
                <div>
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea id="edit-description" rows={4} value={editDraft?.description ?? ""} onChange={(e) => setEditDraft((prev) => prev ? { ...prev, description: e.target.value } : prev)} />
                </div>
                <div>
                  <Label>Category</Label>
                  <Input value={editDraft?.category ?? ""} onChange={(e) => setEditDraft((prev) => prev ? { ...prev, category: e.target.value } : prev)} />
                </div>
                <div>
                  <Label>Tags (comma-separated)</Label>
                  <Input value={(editDraft?.tags ?? []).join(", ")} onChange={(e) => setEditDraft((prev) => prev ? { ...prev, tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) } : prev)} />
                </div>
                <div>
                  <Label>File URL</Label>
                  <Input value={editDraft?.fileUrl ?? ""} onChange={(e) => setEditDraft((prev) => prev ? { ...prev, fileUrl: e.target.value } : prev)} />
                </div>
                <div>
                  <Label>File Type</Label>
                  <Select value={editDraft?.type} onValueChange={(v: any) => setEditDraft((prev) => prev ? { ...prev, type: v } : prev)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="link">Link</SelectItem>
                      <SelectItem value="document">Document</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                  <Button onClick={async () => {
                    try {
                      const res = await fetch('/api/resources', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id: editDraft?.id, title: editDraft?.title, description: editDraft?.description, category: editDraft?.category, fileUrl: editDraft?.fileUrl, fileType: editDraft?.type, tags: editDraft?.tags })
                      })
                      if (!res.ok) throw new Error()
                      toast.success('Resource updated')
                      setResources((prev) => prev.map((r) => r.id === editDraft?.id ? { ...r, title: editDraft?.title || r.title, description: editDraft?.description || r.description, category: editDraft?.category || r.category, fileUrl: editDraft?.fileUrl || r.fileUrl, type: (editDraft?.type as any) || r.type, tags: editDraft?.tags || r.tags } : r))
                      setIsEditDialogOpen(false)
                      setEditing(null)
                      setEditDraft(null)
                    } catch {
                      toast.error('Failed to update resource')
                    }
                  }}>Save Changes</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )
      }
    </>
  )
}
