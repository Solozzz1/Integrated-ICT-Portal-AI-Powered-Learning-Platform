"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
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
import { RoleGuard } from "@/components/auth/role-guard"
import Sidebar from "@/components/navigation/sidebar"
import {
    BookOpen,
    Plus,
    Search,
    FileText,
    Video,
    ImageIcon,
    Link,
    User,
    Download,
    Edit,
    Trash2,
    Eye,
    CheckCircle,
    Clock,
    AlertCircle
} from "lucide-react"

interface Resource {
    id: string
    title: string
    description: string
    category: string
    type: "pdf" | "video" | "link" | "image" | "document"
    fileUrl: string
    uploadedAt: string
    downloads: number
    status: "published" | "draft" | "review"
    tags: string[]
}

export default function EducatorResourcesPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [resources, setResources] = useState<Resource[]>([])
    const [searchTerm, setSearchTerm] = useState("")
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [statusFilter, setStatusFilter] = useState("all")
    const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [uploadForm, setUploadForm] = useState({
        title: "",
        description: "",
        category: "",
        tags: "",
    })
    const [uploadErrors, setUploadErrors] = useState<{ title?: string; description?: string; category?: string }>({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!isLoading && user && user.role === "educator") {
            loadResources()
        }
    }, [user, isLoading])

    const loadResources = async () => {
        try {
            setLoading(true)
            const res = await fetch('/api/resources')
            if (!res.ok) return

            const data = await res.json()
            const mapped: Resource[] = (data.resources || []).map((r: any) => ({
                id: r.id,
                title: r.title,
                description: r.description || "",
                category: r.category,
                type: r.fileType?.includes("pdf") ? "pdf" : r.fileType?.includes("video") ? "video" : r.fileType?.includes("image") ? "image" : r.fileType?.includes("http") ? "link" : "document",
                fileUrl: r.fileUrl,
                uploadedAt: r.uploadedAt,
                downloads: r.downloads || 0,
                status: r.status,
                tags: r.tags || [],
            }))
            setResources(mapped)
        } catch (error) {
            console.error('Error loading resources:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            setSelectedFile(file)
            const fileName = file.name.split(".")[0]
            setUploadForm((prev) => ({
                ...prev,
                title: prev.title || fileName.replace(/[-_]/g, " "),
            }))
        }
    }

    const handleUploadSubmit = async () => {
        setUploadErrors({})

        const errors: { title?: string; description?: string; category?: string } = {}
        if (!uploadForm.title.trim() || uploadForm.title.trim().length < 3) {
            errors.title = "Title must be at least 3 characters"
        }
        if (!uploadForm.description.trim() || uploadForm.description.trim().length < 10) {
            errors.description = "Description must be at least 10 characters"
        }
        if (!uploadForm.category) {
            errors.category = "Please select a category"
        }
        if (Object.keys(errors).length > 0) {
            setUploadErrors(errors)
            return
        }

        if (!selectedFile) {
            toast.error("Please select a file")
            return
        }

        const fileType = selectedFile.type || "document"
        console.log('Educator uploading resource:', selectedFile.name, selectedFile.type)

        try {
            // First, upload the actual file
            const formData = new FormData()
            formData.append('file', selectedFile)
            formData.append('category', 'resources')

            toast.info("Uploading file...")
            const uploadRes = await fetch("/api/uploads/upload", {
                method: "POST",
                body: formData,
            })

            if (!uploadRes.ok) {
                const errorData = await uploadRes.json()
                throw new Error(errorData.error || "File upload failed")
            }

            const uploadData = await uploadRes.json()
            console.log('File uploaded successfully:', uploadData)
            const fileUrl = uploadData.fileUrl

            // Then create the resource record
            const tags = uploadForm.tags
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean)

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
                    status: "published", // Educators can publish directly
                }),
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || "Failed to create resource")
            }

            toast.success("Resource uploaded and published successfully!")
            setIsUploadDialogOpen(false)
            setSelectedFile(null)
            setUploadForm({ title: "", description: "", category: "", tags: "" })
            loadResources()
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

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "published":
                return <CheckCircle className="h-3 w-3" />
            case "draft":
                return <Clock className="h-3 w-3" />
            case "review":
                return <AlertCircle className="h-3 w-3" />
            default:
                return <Clock className="h-3 w-3" />
        }
    }

    const filteredResources = resources.filter(resource => {
        const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
        const matchesCategory = categoryFilter === "all" || resource.category === categoryFilter
        const matchesStatus = statusFilter === "all" || resource.status === statusFilter

        return matchesSearch && matchesCategory && matchesStatus
    })

    const categories = Array.from(new Set(resources.map((r) => r.category)))

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading Resources...</p>
                </div>
            </div>
        )
    }

    return (
        <RoleGuard allowedRoles={["educator"]}>
            <div className="min-h-screen bg-background flex">
                <Sidebar
                    user={user}
                    unreadNotifications={0}
                    isCollapsed={false}
                    onToggle={() => { }}
                />

                <div className="flex-1 flex flex-col">
                    {/* Header */}
                    <header className="border-b border-border bg-card">
                        <div className="flex h-16 items-center justify-between px-6">
                            <div className="flex items-center gap-4">
                                <Button variant="ghost" onClick={() => router.push("/educator")}>
                                    ← Back to Dashboard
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
                                        <h1 className="text-xl font-bold text-foreground">My Resources</h1>
                                        <p className="text-xs text-muted-foreground">Manage your teaching materials</p>
                                    </div>
                                </div>
                            </div>
                            <Badge variant="outline" className="text-blue-600 border-blue-200">
                                <BookOpen className="mr-1 h-3 w-3" />
                                Educator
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
                                    <CardTitle className="text-sm font-medium">Under Review</CardTitle>
                                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{resources.filter((r) => r.status === "review").length}</div>
                                    <p className="text-xs text-muted-foreground">Awaiting approval</p>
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
                                    <CardTitle className="text-sm font-medium">Draft Resources</CardTitle>
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{resources.filter((r) => r.status === "draft").length}</div>
                                    <p className="text-xs text-muted-foreground">Work in progress</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle>My Learning Resources</CardTitle>
                                        <CardDescription>Upload and manage your teaching materials</CardDescription>
                                    </div>
                                    <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Upload Resource
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl">
                                            <DialogHeader>
                                                <DialogTitle>Upload New Resource</DialogTitle>
                                                <DialogDescription>Add a new learning resource for your students</DialogDescription>
                                            </DialogHeader>
                                            <div className="space-y-4">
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
                                                </div>
                                                <div className="flex gap-2 pt-4">
                                                    <Button onClick={handleUploadSubmit} className="flex-1">
                                                        <CheckCircle className="h-4 w-4 mr-2" />
                                                        Upload & Publish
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
                                            <SelectItem value="review">Under Review</SelectItem>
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
                                                        <div className="flex items-center gap-2">
                                                            <Select
                                                                value={resource.status}
                                                                onValueChange={(value: "published" | "draft" | "review") =>
                                                                    handleStatusChange(resource.id, value)
                                                                }
                                                            >
                                                                <SelectTrigger className="w-32">
                                                                    <Badge className={getStatusColor(resource.status)}>
                                                                        {getStatusIcon(resource.status)}
                                                                        <span className="ml-1">{resource.status}</span>
                                                                    </Badge>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="draft">Draft</SelectItem>
                                                                    <SelectItem value="review">Under Review</SelectItem>
                                                                    <SelectItem value="published">Published</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-sm">
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-3 w-3" />
                                                            <div>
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
                                                            <Button variant="ghost" size="sm" onClick={() => router.push(`/resources/${resource.id}`)}>
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Button variant="ghost" size="sm">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button variant="ghost" size="sm">
                                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>Delete resource?</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            This will remove the resource from visibility. You can contact admin to restore if needed.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                        <AlertDialogAction onClick={async () => {
                                                                            const previous = resources
                                                                            setResources(prev => prev.filter(r => r.id !== resource.id))
                                                                            try {
                                                                                const res = await fetch('/api/resources', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: resource.id }) })
                                                                                if (!res.ok) throw new Error('Failed')
                                                                                toast.success('Resource deleted')
                                                                            } catch {
                                                                                toast.error('Failed to delete')
                                                                                setResources(previous)
                                                                            }
                                                                        }}>Delete</AlertDialogAction>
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

                                {filteredResources.length === 0 && (
                                    <div className="text-center py-8">
                                        <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold mb-2">No resources found</h3>
                                        <p className="text-muted-foreground mb-4">
                                            {resources.length === 0
                                                ? "You haven't uploaded any resources yet. Start by uploading your first teaching material."
                                                : "No resources match your current filters. Try adjusting your search criteria."
                                            }
                                        </p>
                                        {resources.length === 0 && (
                                            <Button onClick={() => setIsUploadDialogOpen(true)}>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Upload Your First Resource
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </RoleGuard>
    )
}
