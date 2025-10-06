"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Lightbulb,
    Plus,
    Search,
    Filter,
    Eye,
    Github,
    ExternalLink,
    Users,
    Calendar,
    DollarSign,
    Star,
    Clock,
    CheckCircle,
    XCircle,
    Zap,
} from "lucide-react"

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
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [statusFilter, setStatusFilter] = useState("all")
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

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
        teamMembers: [] as string[],
        budget: "",
        timeline: "",
        requirements: "",
        deliverables: "",
    })

    useEffect(() => {
        loadProjects()
    }, [])

    const loadProjects = async () => {
        try {
            const res = await fetch("/api/innovation/projects")

            if (res.ok) {
                const data = await res.json()
                setProjects(data.projects || [])
            } else {
                const errorData = await res.json()
                console.error("Error response:", errorData)
                alert(`Failed to load projects: ${errorData.error || 'Unknown error'}`)
            }
        } catch (error) {
            console.error("Error loading projects:", error)
            alert("Network error loading projects. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    const handleCreateProject = async () => {
        if (!user) {
            router.push("/login")
            return
        }

        // Validate required fields
        if (!formData.title.trim()) {
            alert("Please enter a project title")
            return
        }
        if (!formData.description.trim()) {
            alert("Please enter a project description")
            return
        }
        if (!formData.category) {
            alert("Please select a category")
            return
        }

        try {
            const res = await fetch("/api/innovation/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    // Ensure required fields are present
                    title: formData.title.trim(),
                    description: formData.description.trim(),
                    category: formData.category,
                    priority: formData.priority || "medium",
                    tags: formData.tags || [],
                    teamMembers: formData.teamMembers.filter(Boolean),
                    budget: formData.budget ? parseFloat(formData.budget) : undefined,
                    timeline: formData.timeline || undefined,
                    requirements: formData.requirements || undefined,
                    deliverables: formData.deliverables || undefined,
                    imageUrl: formData.imageUrl || undefined,
                    githubUrl: formData.githubUrl || undefined,
                    demoUrl: formData.demoUrl || undefined,
                }),
            })

            if (res.ok) {
                const result = await res.json()
                console.log("Project created successfully:", result)
                setIsCreateDialogOpen(false)
                resetForm()
                loadProjects()
                alert("Project submitted successfully!")
            } else {
                const error = await res.json()
                console.error("Error creating project:", error)
                alert(`Error: ${error.error?.fieldErrors ? JSON.stringify(error.error.fieldErrors) : error.error || "Failed to create project"}`)
            }
        } catch (error) {
            console.error("Error creating project:", error)
            alert("Network error. Please try again.")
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
            teamMembers: [],
            budget: "",
            timeline: "",
            requirements: "",
            deliverables: "",
        })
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
        const matchesCategory = categoryFilter === "all" || project.category === categoryFilter
        const matchesStatus = statusFilter === "all" || project.status === statusFilter

        return matchesSearch && matchesCategory && matchesStatus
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
                <div className="container mx-auto px-4 py-8">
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
                                <h1 className="text-3xl font-bold">Innovation Lab</h1>
                                <p className="text-muted-foreground">Fostering innovation and technological advancement in Zimbabwe</p>
                            </div>
                        </div>
                        {user && (
                            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Submit Project
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                    <DialogHeader>
                                        <DialogTitle>Submit Innovation Project</DialogTitle>
                                        <DialogDescription>
                                            Share your innovative ideas and projects with the community.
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
                                        </div>
                                        <div>
                                            <Label htmlFor="description">Description</Label>
                                            <Textarea
                                                id="description"
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                placeholder="Describe your project..."
                                                rows={4}
                                            />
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
                                        <div>
                                            <Label htmlFor="imageUrl">Project Image URL</Label>
                                            <Input
                                                id="imageUrl"
                                                value={formData.imageUrl}
                                                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                                placeholder="https://example.com/image.jpg"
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
                                            </div>
                                            <div>
                                                <Label htmlFor="demoUrl">Demo URL</Label>
                                                <Input
                                                    id="demoUrl"
                                                    value={formData.demoUrl}
                                                    onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                                                    placeholder="https://demo.example.com"
                                                />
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
                                                Submit Project
                                            </Button>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-6">
                {/* Hero Section */}
                <div className="text-center mb-12">
                    <div className="flex justify-center mb-4">
                        <div className="p-4 rounded-full bg-primary/10">
                            <Zap className="h-12 w-12 text-primary" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold mb-4">Empowering Innovation in Zimbabwe</h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        The Innovation Lab is a platform for Zimbabwe's brightest minds to showcase their technological innovations,
                        collaborate on projects, and drive digital transformation across the nation.
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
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
                            <CardTitle className="text-sm font-medium">Active Innovators</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {new Set(projects.map(p => p.authorId)).size}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Explore Projects</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                        </div>
                    </CardContent>
                </Card>

                {/* Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map((project) => (
                        <Card key={project.id} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-lg line-clamp-2">{project.title}</CardTitle>
                                        <CardDescription className="mt-2 line-clamp-3">
                                            {project.description}
                                        </CardDescription>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    <Badge className={getStatusColor(project.status)}>
                                        {project.status.replace("-", " ").toUpperCase()}
                                    </Badge>
                                    <Badge variant="outline">
                                        {project.category.replace("-", " ").toUpperCase()}
                                    </Badge>
                                    <Badge className={getPriorityColor(project.priority)}>
                                        {project.priority.toUpperCase()}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Users className="h-4 w-4" />
                                        <span>{project.author.name}</span>
                                    </div>

                                    {project.timeline && (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Calendar className="h-4 w-4" />
                                            <span>{project.timeline.replace("-", " ")}</span>
                                        </div>
                                    )}

                                    {project.budget && (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <DollarSign className="h-4 w-4" />
                                            <span>${project.budget.toLocaleString()}</span>
                                        </div>
                                    )}

                                    <div className="flex flex-wrap gap-1">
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

                                    <div className="flex gap-2 pt-2">
                                        {project.githubUrl && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => window.open(project.githubUrl, "_blank")}
                                            >
                                                <Github className="h-4 w-4 mr-1" />
                                                Code
                                            </Button>
                                        )}
                                        {project.demoUrl && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => window.open(project.demoUrl, "_blank")}
                                            >
                                                <ExternalLink className="h-4 w-4 mr-1" />
                                                Demo
                                            </Button>
                                        )}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.push(`/innovation/${project.id}`)}
                                        >
                                            <Eye className="h-4 w-4 mr-1" />
                                            View
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {filteredProjects.length === 0 && (
                    <div className="text-center py-12">
                        <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No projects found</h3>
                        <p className="text-muted-foreground">
                            {searchTerm || categoryFilter !== "all" || statusFilter !== "all"
                                ? "Try adjusting your filters to see more projects."
                                : "Be the first to submit an innovation project!"}
                        </p>
                        {user && (
                            <Button className="mt-4" onClick={() => setIsCreateDialogOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Submit Project
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
