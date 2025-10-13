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
import {
    Lightbulb,
    Plus,
    Edit,
    Trash2,
    Search,
    Filter,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    Star,
    Users,
    Calendar,
    DollarSign,
    ExternalLink,
    Github,
    MoreHorizontal,
} from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface InnovationProject {
    id: string
    title: string
    description: string
    category: string
    status: string
    priority: string
    tags: string[]
    imageUrl?: string
    githubUrl?: string
    demoUrl?: string
    authorId: string
    mentorId?: string
    teamMembers: string[]
    budget?: number
    timeline?: string
    requirements?: string
    deliverables?: string
    createdAt: string
    updatedAt: string
    submittedAt?: string
    approvedAt?: string
    completedAt?: string
    author: {
        id: string
        name: string
        email: string
    }
    mentor?: {
        id: string
        name: string
        email: string
    }
    _count: {
        submissions: number
        reviews: number
    }
}

export default function InnovationLabPage() {
    const { user } = useAuth()
    const router = useRouter()
    const [projects, setProjects] = useState<InnovationProject[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [priorityFilter, setPriorityFilter] = useState("all")
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [editingProject, setEditingProject] = useState<InnovationProject | null>(null)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        priority: "medium",
        tags: [] as string[],
        imageUrl: "",
        githubUrl: "",
        demoUrl: "",
        mentorId: "",
        teamMembers: [] as string[],
        budget: "",
        timeline: "",
        requirements: "",
        deliverables: "",
    })
    const [formErrors, setFormErrors] = useState<{ title?: string; description?: string; category?: string; githubUrl?: string; demoUrl?: string; budget?: string }>({})

    useEffect(() => {
        if (user?.role !== "admin") {
            router.push("/")
            return
        }
        loadProjects()
    }, [user, router])

    const loadProjects = async () => {
        try {
            const res = await fetch("/api/innovations")
            if (res.ok) {
                const data = await res.json()
                setProjects(data.innovations || [])
            }
        } catch (error) {
            console.error("Error loading projects:", error)
            toast.error("Failed to load projects")
        } finally {
            setLoading(false)
        }
    }

    const handleCreateProject = async () => {
        setFormErrors({})

        const errors: { title?: string; description?: string; category?: string; githubUrl?: string; demoUrl?: string; budget?: string } = {}
        if (!formData.title.trim() || formData.title.trim().length < 5) {
            errors.title = "Title must be at least 5 characters"
        }
        if (!formData.description.trim() || formData.description.trim().length < 20) {
            errors.description = "Description must be at least 20 characters"
        }
        if (!formData.category) {
            errors.category = "Please select a category"
        }
        if (formData.githubUrl && !formData.githubUrl.match(/^https?:\/\/.+/)) {
            errors.githubUrl = "Please enter a valid URL"
        }
        if (formData.demoUrl && !formData.demoUrl.match(/^https?:\/\/.+/)) {
            errors.demoUrl = "Please enter a valid URL"
        }
        if (formData.budget && isNaN(parseFloat(formData.budget))) {
            errors.budget = "Budget must be a valid number"
        }
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors)
            return
        }

        try {
            const res = await fetch("/api/innovations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    budget: formData.budget ? parseFloat(formData.budget) : undefined,
                    teamMembers: formData.teamMembers.filter(Boolean),
                    status: "draft",
                }),
            })

            if (res.ok) {
                toast.success("Project created successfully")
                setIsCreateDialogOpen(false)
                resetForm()
                loadProjects()
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to create project")
            }
        } catch (error) {
            console.error("Error creating project:", error)
            toast.error("Failed to create project")
        }
    }

    const handleUpdateProject = async () => {
        if (!editingProject) return

        try {
            const res = await fetch("/api/innovations", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: editingProject.id,
                    ...formData,
                    budget: formData.budget ? parseFloat(formData.budget) : undefined,
                    teamMembers: formData.teamMembers.filter(Boolean),
                }),
            })

            if (res.ok) {
                toast.success("Project updated successfully")
                setIsEditDialogOpen(false)
                setEditingProject(null)
                resetForm()
                loadProjects()
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to update project")
            }
        } catch (error) {
            console.error("Error updating project:", error)
            toast.error("Failed to update project")
        }
    }

    const handleDeleteProject = async (projectId: string) => {
        try {
            const res = await fetch("/api/innovations", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: projectId }),
            })

            if (res.ok) {
                toast.success("Project deleted successfully")
                loadProjects()
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to delete project")
            }
        } catch (error) {
            console.error("Error deleting project:", error)
            toast.error("Failed to delete project")
        }
    }

    const handleStatusChange = async (projectId: string, newStatus: string) => {
        try {
            const res = await fetch("/api/innovations", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: projectId, status: newStatus }),
            })

            if (res.ok) {
                toast.success("Project status updated")
                loadProjects()
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to update status")
            }
        } catch (error) {
            console.error("Error updating status:", error)
            toast.error("Failed to update status")
        }
    }

    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            category: "",
            priority: "medium",
            tags: [],
            imageUrl: "",
            githubUrl: "",
            demoUrl: "",
            mentorId: "",
            teamMembers: [],
            budget: "",
            timeline: "",
            requirements: "",
            deliverables: "",
        })
    }

    const openEditDialog = (project: InnovationProject) => {
        setEditingProject(project)
        setFormData({
            title: project.title,
            description: project.description,
            category: project.category,
            priority: project.priority,
            tags: project.tags,
            imageUrl: project.imageUrl || "",
            githubUrl: project.githubUrl || "",
            demoUrl: project.demoUrl || "",
            mentorId: project.mentorId || "",
            teamMembers: project.teamMembers,
            budget: project.budget?.toString() || "",
            timeline: project.timeline || "",
            requirements: project.requirements || "",
            deliverables: project.deliverables || "",
        })
        setIsEditDialogOpen(true)
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "draft":
                return "bg-gray-100 text-gray-800"
            case "submitted":
                return "bg-blue-100 text-blue-800"
            case "under-review":
                return "bg-yellow-100 text-yellow-800"
            case "approved":
                return "bg-green-100 text-green-800"
            case "rejected":
                return "bg-red-100 text-red-800"
            case "in-development":
                return "bg-purple-100 text-purple-800"
            case "completed":
                return "bg-emerald-100 text-emerald-800"
            default:
                return "bg-gray-100 text-gray-800"
        }
    }

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "low":
                return "bg-green-100 text-green-800"
            case "medium":
                return "bg-yellow-100 text-yellow-800"
            case "high":
                return "bg-orange-100 text-orange-800"
            case "critical":
                return "bg-red-100 text-red-800"
            default:
                return "bg-gray-100 text-gray-800"
        }
    }

    const filteredProjects = projects.filter((project) => {
        const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            project.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
        const matchesStatus = statusFilter === "all" || project.status === statusFilter
        const matchesCategory = categoryFilter === "all" || project.category === categoryFilter
        const matchesPriority = priorityFilter === "all" || project.priority === priorityFilter

        return matchesSearch && matchesStatus && matchesCategory && matchesPriority
    })

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading Innovation Lab...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm border">
                                <img
                                    src="/zimbabwe-coat-of-arms.jpg"
                                    alt="Zimbabwe Coat of Arms"
                                    className="h-10 w-10 object-contain"
                                />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">Innovation Lab Management</h1>
                                <p className="text-sm text-muted-foreground">Manage innovation projects and submissions</p>
                            </div>
                        </div>
                        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    New Project
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>Create Innovation Project</DialogTitle>
                                    <DialogDescription>
                                        Create a new innovation project for the lab.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="title">Project Title</Label>
                                        <Input
                                            id="title"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="Enter project title..."
                                        />
                                        {formErrors.title && <p className="text-xs text-red-600 mt-1">{formErrors.title}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="description">Description</Label>
                                        <Textarea
                                            id="description"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Describe the project..."
                                            rows={4}
                                        />
                                        {formErrors.description && <p className="text-xs text-red-600 mt-1">{formErrors.description}</p>}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="category">Category</Label>
                                            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="mobile-app">Mobile App</SelectItem>
                                                    <SelectItem value="web-app">Web App</SelectItem>
                                                    <SelectItem value="iot">IoT</SelectItem>
                                                    <SelectItem value="ai">AI/ML</SelectItem>
                                                    <SelectItem value="blockchain">Blockchain</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {formErrors.category && <p className="text-xs text-red-600 mt-1">{formErrors.category}</p>}
                                        </div>
                                        <div>
                                            <Label htmlFor="priority">Priority</Label>
                                            <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="low">Low</SelectItem>
                                                    <SelectItem value="medium">Medium</SelectItem>
                                                    <SelectItem value="high">High</SelectItem>
                                                    <SelectItem value="critical">Critical</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                                        <Input
                                            id="tags"
                                            value={formData.tags.join(", ")}
                                            onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) })}
                                            placeholder="innovation, mobile, zimbabwe"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="githubUrl">GitHub URL</Label>
                                            <Input
                                                id="githubUrl"
                                                value={formData.githubUrl}
                                                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                                                placeholder="https://github.com/..."
                                            />
                                            {formErrors.githubUrl && <p className="text-xs text-red-600 mt-1">{formErrors.githubUrl}</p>}
                                        </div>
                                        <div>
                                            <Label htmlFor="demoUrl">Demo URL</Label>
                                            <Input
                                                id="demoUrl"
                                                value={formData.demoUrl}
                                                onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                                                placeholder="https://demo.example.com"
                                            />
                                            {formErrors.demoUrl && <p className="text-xs text-red-600 mt-1">{formErrors.demoUrl}</p>}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="budget">Budget (USD)</Label>
                                            <Input
                                                id="budget"
                                                type="number"
                                                value={formData.budget}
                                                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                                placeholder="0.00"
                                            />
                                            {formErrors.budget && <p className="text-xs text-red-600 mt-1">{formErrors.budget}</p>}
                                        </div>
                                        <div>
                                            <Label htmlFor="timeline">Timeline</Label>
                                            <Select value={formData.timeline} onValueChange={(value) => setFormData({ ...formData, timeline: value })}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select timeline" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="1-month">1 Month</SelectItem>
                                                    <SelectItem value="3-months">3 Months</SelectItem>
                                                    <SelectItem value="6-months">6 Months</SelectItem>
                                                    <SelectItem value="1-year">1 Year</SelectItem>
                                                    <SelectItem value="ongoing">Ongoing</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="requirements">Requirements</Label>
                                        <Textarea
                                            id="requirements"
                                            value={formData.requirements}
                                            onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                                            placeholder="Project requirements..."
                                            rows={3}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="deliverables">Deliverables</Label>
                                        <Textarea
                                            id="deliverables"
                                            value={formData.deliverables}
                                            onChange={(e) => setFormData({ ...formData, deliverables: e.target.value })}
                                            placeholder="Expected deliverables..."
                                            rows={3}
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                            Cancel
                                        </Button>
                                        <Button onClick={handleCreateProject}>
                                            Create Project
                                        </Button>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                            <Lightbulb className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{projects.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">In Development</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {projects.filter(p => p.status === "in-development").length}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Completed</CardTitle>
                            <CheckCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {projects.filter(p => p.status === "completed").length}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Under Review</CardTitle>
                            <Eye className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {projects.filter(p => p.status === "under-review").length}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <Label htmlFor="search">Search</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="search"
                                        placeholder="Search projects..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div>
                                <Label htmlFor="status">Status</Label>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="submitted">Submitted</SelectItem>
                                        <SelectItem value="under-review">Under Review</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
                                        <SelectItem value="rejected">Rejected</SelectItem>
                                        <SelectItem value="in-development">In Development</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="category">Category</Label>
                                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        <SelectItem value="mobile-app">Mobile App</SelectItem>
                                        <SelectItem value="web-app">Web App</SelectItem>
                                        <SelectItem value="iot">IoT</SelectItem>
                                        <SelectItem value="ai">AI/ML</SelectItem>
                                        <SelectItem value="blockchain">Blockchain</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="priority">Priority</Label>
                                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Priorities</SelectItem>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="critical">Critical</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Projects Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Innovation Projects</CardTitle>
                        <CardDescription>
                            Manage and review innovation projects in the lab.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Project</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Priority</TableHead>
                                        <TableHead>Author</TableHead>
                                        <TableHead>Timeline</TableHead>
                                        <TableHead>Budget</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredProjects.map((project) => (
                                        <TableRow key={project.id}>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">{project.title}</div>
                                                    <div className="text-sm text-muted-foreground line-clamp-2">
                                                        {project.description}
                                                    </div>
                                                    <div className="flex flex-wrap gap-1 mt-1">
                                                        {project.tags.slice(0, 3).map((tag, index) => (
                                                            <Badge key={index} variant="secondary" className="text-xs">
                                                                {tag}
                                                            </Badge>
                                                        ))}
                                                        {project.tags.length > 3 && (
                                                            <Badge variant="secondary" className="text-xs">
                                                                +{project.tags.length - 3}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {project.category.replace("-", " ").toUpperCase()}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getStatusColor(project.status)}>
                                                    {project.status.replace("-", " ").toUpperCase()}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getPriorityColor(project.priority)}>
                                                    {project.priority.toUpperCase()}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">{project.author.name}</div>
                                                    <div className="text-sm text-muted-foreground">{project.author.email}</div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {project.timeline ? (
                                                    <Badge variant="outline">{project.timeline.replace("-", " ")}</Badge>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {project.budget ? (
                                                    <div className="flex items-center gap-1">
                                                        <DollarSign className="h-3 w-3" />
                                                        {project.budget.toLocaleString()}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => openEditDialog(project)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        {project.githubUrl && (
                                                            <DropdownMenuItem onClick={() => window.open(project.githubUrl, "_blank")}>
                                                                <Github className="mr-2 h-4 w-4" />
                                                                View GitHub
                                                            </DropdownMenuItem>
                                                        )}
                                                        {project.demoUrl && (
                                                            <DropdownMenuItem onClick={() => window.open(project.demoUrl, "_blank")}>
                                                                <ExternalLink className="mr-2 h-4 w-4" />
                                                                View Demo
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem onClick={() => handleStatusChange(project.id, "approved")}>
                                                            <CheckCircle className="mr-2 h-4 w-4" />
                                                            Approve
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleStatusChange(project.id, "rejected")}>
                                                            <XCircle className="mr-2 h-4 w-4" />
                                                            Reject
                                                        </DropdownMenuItem>
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>Delete Project</AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        Are you sure you want to delete "{project.title}"? This action cannot be undone.
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction onClick={() => handleDeleteProject(project.id)}>
                                                                        Delete
                                                                    </AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* Edit Dialog */}
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Edit Innovation Project</DialogTitle>
                            <DialogDescription>
                                Update the project details.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="edit-title">Project Title</Label>
                                <Input
                                    id="edit-title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Enter project title..."
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-description">Description</Label>
                                <Textarea
                                    id="edit-description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Describe the project..."
                                    rows={4}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="edit-category">Category</Label>
                                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="mobile-app">Mobile App</SelectItem>
                                            <SelectItem value="web-app">Web App</SelectItem>
                                            <SelectItem value="iot">IoT</SelectItem>
                                            <SelectItem value="ai">AI/ML</SelectItem>
                                            <SelectItem value="blockchain">Blockchain</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="edit-priority">Priority</Label>
                                    <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">Low</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="high">High</SelectItem>
                                            <SelectItem value="critical">Critical</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div>
                                <Label htmlFor="edit-tags">Tags (comma-separated)</Label>
                                <Input
                                    id="edit-tags"
                                    value={formData.tags.join(", ")}
                                    onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) })}
                                    placeholder="innovation, mobile, zimbabwe"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="edit-githubUrl">GitHub URL</Label>
                                    <Input
                                        id="edit-githubUrl"
                                        value={formData.githubUrl}
                                        onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                                        placeholder="https://github.com/..."
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="edit-demoUrl">Demo URL</Label>
                                    <Input
                                        id="edit-demoUrl"
                                        value={formData.demoUrl}
                                        onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                                        placeholder="https://demo.example.com"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="edit-budget">Budget (USD)</Label>
                                    <Input
                                        id="edit-budget"
                                        type="number"
                                        value={formData.budget}
                                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="edit-timeline">Timeline</Label>
                                    <Select value={formData.timeline} onValueChange={(value) => setFormData({ ...formData, timeline: value })}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select timeline" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1-month">1 Month</SelectItem>
                                            <SelectItem value="3-months">3 Months</SelectItem>
                                            <SelectItem value="6-months">6 Months</SelectItem>
                                            <SelectItem value="1-year">1 Year</SelectItem>
                                            <SelectItem value="ongoing">Ongoing</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div>
                                <Label htmlFor="edit-requirements">Requirements</Label>
                                <Textarea
                                    id="edit-requirements"
                                    value={formData.requirements}
                                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                                    placeholder="Project requirements..."
                                    rows={3}
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-deliverables">Deliverables</Label>
                                <Textarea
                                    id="edit-deliverables"
                                    value={formData.deliverables}
                                    onChange={(e) => setFormData({ ...formData, deliverables: e.target.value })}
                                    placeholder="Expected deliverables..."
                                    rows={3}
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleUpdateProject}>
                                    Update Project
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    )
}
