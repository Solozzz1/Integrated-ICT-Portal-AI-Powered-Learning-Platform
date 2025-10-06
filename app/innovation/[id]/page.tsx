"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    ArrowLeft,
    Calendar,
    DollarSign,
    Github,
    ExternalLink,
    Users,
    Clock,
    CheckCircle,
    Star,
    Zap,
    Lightbulb,
    Target,
    FileText,
    AlertCircle,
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

export default function InnovationProjectPage({ params }: { params: { id: string } }) {
    const { user } = useAuth()
    const router = useRouter()
    const [project, setProject] = useState<InnovationProject | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [editFormData, setEditFormData] = useState({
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
        loadProject()
    }, [params.id])

    const loadProject = async () => {
        try {
            const res = await fetch(`/api/innovation/projects/${params.id}`)

            if (res.ok) {
                const data = await res.json()
                setProject(data.project)
                // Populate edit form with current project data
                setEditFormData({
                    title: data.project.title,
                    description: data.project.description,
                    category: data.project.category,
                    priority: data.project.priority,
                    tags: data.project.tags,
                    imageUrl: data.project.imageUrl || "",
                    githubUrl: data.project.githubUrl || "",
                    demoUrl: data.project.demoUrl || "",
                    teamMembers: data.project.teamMembers,
                    budget: data.project.budget?.toString() || "",
                    timeline: data.project.timeline || "",
                    requirements: data.project.requirements || "",
                    deliverables: data.project.deliverables || "",
                })
            } else {
                const errorData = await res.json()
                setError(errorData.error || "Failed to load project")
            }
        } catch (error) {
            console.error("Error loading project:", error)
            setError("Network error loading project")
        } finally {
            setLoading(false)
        }
    }

    const handleEditProject = async () => {
        if (!project) return

        setIsSubmitting(true)
        try {
            const res = await fetch(`/api/innovation/projects/${params.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: editFormData.title.trim(),
                    description: editFormData.description.trim(),
                    category: editFormData.category,
                    priority: editFormData.priority,
                    tags: editFormData.tags,
                    teamMembers: editFormData.teamMembers.filter(Boolean),
                    budget: editFormData.budget ? parseFloat(editFormData.budget) : undefined,
                    timeline: editFormData.timeline || undefined,
                    requirements: editFormData.requirements || undefined,
                    deliverables: editFormData.deliverables || undefined,
                    imageUrl: editFormData.imageUrl || undefined,
                    githubUrl: editFormData.githubUrl || undefined,
                    demoUrl: editFormData.demoUrl || undefined,
                }),
            })

            if (res.ok) {
                const result = await res.json()
                setProject(result.project)
                setIsEditDialogOpen(false)
                alert("Project updated successfully!")
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error || "Failed to update project"}`)
            }
        } catch (error) {
            console.error("Error updating project:", error)
            alert("Network error. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleSubmitForReview = async () => {
        if (!project) return

        if (!confirm("Are you sure you want to submit this project for review? This action cannot be undone.")) {
            return
        }

        setIsSubmitting(true)
        try {
            const res = await fetch(`/api/innovation/projects/${params.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status: "submitted",
                    submittedAt: new Date().toISOString()
                }),
            })

            if (res.ok) {
                const result = await res.json()
                setProject(result.project)
                alert("Project submitted for review successfully!")
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error || "Failed to submit project"}`)
            }
        } catch (error) {
            console.error("Error submitting project:", error)
            alert("Network error. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDeleteProject = async () => {
        if (!project) return

        if (!confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
            return
        }

        setIsSubmitting(true)
        try {
            const res = await fetch(`/api/innovation/projects/${params.id}`, {
                method: "DELETE",
            })

            if (res.ok) {
                alert("Project deleted successfully!")
                router.push("/innovation")
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error || "Failed to delete project"}`)
            }
        } catch (error) {
            console.error("Error deleting project:", error)
            alert("Network error. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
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

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case "mobile-app":
                return <Zap className="h-4 w-4" />
            case "web-app":
                return <Lightbulb className="h-4 w-4" />
            case "iot":
                return <Target className="h-4 w-4" />
            case "ai":
                return <Star className="h-4 w-4" />
            case "blockchain":
                return <CheckCircle className="h-4 w-4" />
            default:
                return <FileText className="h-4 w-4" />
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading project...</p>
                </div>
            </div>
        )
    }

    if (error || !project) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold mb-2">Project Not Found</h1>
                    <p className="text-muted-foreground mb-4">
                        {error || "The project you're looking for doesn't exist or has been removed."}
                    </p>
                    <Button onClick={() => router.push("/innovation")}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Innovation Lab
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push("/innovation")}
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Innovation Lab
                            </Button>
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm border">
                                    <img
                                        src="/zimbabwe-coat-of-arms.jpg"
                                        alt="Zimbabwe Coat of Arms"
                                        className="h-10 w-10 object-contain"
                                    />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold">Innovation Project</h1>
                                    <p className="text-muted-foreground">Project Details & Information</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(project.status)}>
                                {project.status.replace("-", " ").toUpperCase()}
                            </Badge>
                            <Badge className={getPriorityColor(project.priority)}>
                                {project.priority.toUpperCase()}
                            </Badge>
                        </div>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Project Header */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-3xl mb-2">{project.title}</CardTitle>
                                        <CardDescription className="text-lg">
                                            {project.description}
                                        </CardDescription>
                                    </div>
                                    {project.imageUrl && (
                                        <div className="ml-4">
                                            <img
                                                src={project.imageUrl}
                                                alt={project.title}
                                                className="w-32 h-32 object-cover rounded-lg"
                                            />
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-2 mt-4">
                                    <Badge variant="outline" className="flex items-center gap-1">
                                        {getCategoryIcon(project.category)}
                                        {project.category.replace("-", " ").toUpperCase()}
                                    </Badge>
                                    {project.tags.map((tag, index) => (
                                        <Badge key={index} variant="secondary">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                            </CardHeader>
                        </Card>

                        {/* Project Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Project Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {project.requirements && (
                                    <div>
                                        <h4 className="font-semibold mb-2">Requirements</h4>
                                        <p className="text-muted-foreground">{project.requirements}</p>
                                    </div>
                                )}
                                {project.deliverables && (
                                    <div>
                                        <h4 className="font-semibold mb-2">Deliverables</h4>
                                        <p className="text-muted-foreground">{project.deliverables}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Project Links */}
                        {(project.githubUrl || project.demoUrl) && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Project Links</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex gap-4">
                                        {project.githubUrl && (
                                            <Button
                                                variant="outline"
                                                onClick={() => window.open(project.githubUrl, "_blank")}
                                            >
                                                <Github className="mr-2 h-4 w-4" />
                                                View Code
                                            </Button>
                                        )}
                                        {project.demoUrl && (
                                            <Button
                                                variant="outline"
                                                onClick={() => window.open(project.demoUrl, "_blank")}
                                            >
                                                <ExternalLink className="mr-2 h-4 w-4" />
                                                Live Demo
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Project Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Project Stats</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm">Author: {project.author.name}</span>
                                </div>
                                {project.timeline && (
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">Timeline: {project.timeline.replace("-", " ")}</span>
                                    </div>
                                )}
                                {project.budget && (
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">Budget: ${project.budget.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm">
                                        Created: {new Date(project.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Team Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Team</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Author</h4>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                            <span className="text-sm font-medium">
                                                {project.author.name.charAt(0)}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium">{project.author.name}</p>
                                            <p className="text-xs text-muted-foreground">{project.author.email}</p>
                                        </div>
                                    </div>
                                </div>
                                {project.mentor && (
                                    <div>
                                        <h4 className="font-semibold mb-2">Mentor</h4>
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                                <span className="text-sm font-medium">
                                                    {project.mentor.name.charAt(0)}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium">{project.mentor.name}</p>
                                                <p className="text-xs text-muted-foreground">{project.mentor.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {project.teamMembers.length > 0 && (
                                    <div>
                                        <h4 className="font-semibold mb-2">Team Members</h4>
                                        <p className="text-sm text-muted-foreground">
                                            {project.teamMembers.length} team member(s)
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Project Actions */}
                        {user && user.id === project.authorId && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Project Actions</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                                        <DialogTrigger asChild>
                                            <Button className="w-full" variant="outline" disabled={isSubmitting}>
                                                Edit Project
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Edit Project</DialogTitle>
                                                <DialogDescription>
                                                    Update your project information and details.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="space-y-4">
                                                <div>
                                                    <Label htmlFor="edit-title">Project Title</Label>
                                                    <Input
                                                        id="edit-title"
                                                        value={editFormData.title}
                                                        onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                                                        placeholder="Enter project title..."
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="edit-description">Description</Label>
                                                    <Textarea
                                                        id="edit-description"
                                                        value={editFormData.description}
                                                        onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                                                        placeholder="Describe your project..."
                                                        rows={4}
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <Label htmlFor="edit-category">Category</Label>
                                                        <Select value={editFormData.category} onValueChange={(value) => setEditFormData({ ...editFormData, category: value })}>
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
                                                        <Select value={editFormData.priority} onValueChange={(value) => setEditFormData({ ...editFormData, priority: value })}>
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
                                                        value={editFormData.tags.join(", ")}
                                                        onChange={(e) => setEditFormData({ ...editFormData, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) })}
                                                        placeholder="innovation, mobile, zimbabwe"
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="edit-imageUrl">Project Image URL</Label>
                                                    <Input
                                                        id="edit-imageUrl"
                                                        value={editFormData.imageUrl}
                                                        onChange={(e) => setEditFormData({ ...editFormData, imageUrl: e.target.value })}
                                                        placeholder="https://example.com/image.jpg"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <Label htmlFor="edit-githubUrl">GitHub URL</Label>
                                                        <Input
                                                            id="edit-githubUrl"
                                                            value={editFormData.githubUrl}
                                                            onChange={(e) => setEditFormData({ ...editFormData, githubUrl: e.target.value })}
                                                            placeholder="https://github.com/..."
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="edit-demoUrl">Demo URL</Label>
                                                        <Input
                                                            id="edit-demoUrl"
                                                            value={editFormData.demoUrl}
                                                            onChange={(e) => setEditFormData({ ...editFormData, demoUrl: e.target.value })}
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
                                                            value={editFormData.budget}
                                                            onChange={(e) => setEditFormData({ ...editFormData, budget: e.target.value })}
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="edit-timeline">Timeline</Label>
                                                        <Select value={editFormData.timeline} onValueChange={(value) => setEditFormData({ ...editFormData, timeline: value })}>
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
                                                        value={editFormData.requirements}
                                                        onChange={(e) => setEditFormData({ ...editFormData, requirements: e.target.value })}
                                                        placeholder="Project requirements..."
                                                        rows={3}
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="edit-deliverables">Deliverables</Label>
                                                    <Textarea
                                                        id="edit-deliverables"
                                                        value={editFormData.deliverables}
                                                        onChange={(e) => setEditFormData({ ...editFormData, deliverables: e.target.value })}
                                                        placeholder="Expected deliverables..."
                                                        rows={3}
                                                    />
                                                </div>
                                                <div className="flex justify-end gap-2">
                                                    <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                                                        Cancel
                                                    </Button>
                                                    <Button onClick={handleEditProject} disabled={isSubmitting}>
                                                        {isSubmitting ? "Updating..." : "Update Project"}
                                                    </Button>
                                                </div>
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                    {project.status === "draft" && (
                                        <Button
                                            className="w-full"
                                            variant="outline"
                                            onClick={handleSubmitForReview}
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? "Submitting..." : "Submit for Review"}
                                        </Button>
                                    )}
                                    <Button
                                        className="w-full"
                                        variant="destructive"
                                        onClick={handleDeleteProject}
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? "Deleting..." : "Delete Project"}
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
