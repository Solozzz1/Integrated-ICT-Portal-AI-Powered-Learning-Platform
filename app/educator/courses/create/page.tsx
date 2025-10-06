"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { RoleGuard } from "@/components/auth/role-guard"
import Sidebar from "@/components/navigation/sidebar"
import {
    BookOpen,
    Plus,
    X,
    Save,
    Eye,
    Users,
    Clock,
    Award,
    FileText,
    Video,
    Link
} from "lucide-react"

interface CourseModule {
    id: string
    title: string
    description: string
    type: "video" | "document" | "quiz" | "assignment" | "link"
    duration: number
    content: string
    order: number
}

export default function CreateCoursePage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [creating, setCreating] = useState(false)
    const [previewMode, setPreviewMode] = useState(false)

    const [courseData, setCourseData] = useState({
        title: "",
        description: "",
        category: "",
        difficulty: "beginner" as "beginner" | "intermediate" | "advanced",
        estimatedDuration: 0,
        tags: "",
        objectives: "",
        prerequisites: ""
    })

    const [modules, setModules] = useState<CourseModule[]>([])
    const [newModule, setNewModule] = useState({
        title: "",
        description: "",
        type: "video" as "video" | "document" | "quiz" | "assignment" | "link",
        duration: 0,
        content: ""
    })

    const [errors, setErrors] = useState<{ [key: string]: string }>({})

    const validateCourse = () => {
        const newErrors: { [key: string]: string } = {}

        if (!courseData.title.trim() || courseData.title.trim().length < 3) {
            newErrors.title = "Course title must be at least 3 characters"
        }

        if (!courseData.description.trim() || courseData.description.trim().length < 20) {
            newErrors.description = "Description must be at least 20 characters"
        }

        if (!courseData.category) {
            newErrors.category = "Please select a category"
        }

        if (courseData.estimatedDuration < 1) {
            newErrors.estimatedDuration = "Estimated duration must be at least 1 hour"
        }

        if (modules.length === 0) {
            newErrors.modules = "Course must have at least one module"
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const addModule = () => {
        if (!newModule.title.trim() || !newModule.description.trim()) {
            toast.error("Please fill in module title and description")
            return
        }

        const module: CourseModule = {
            id: Date.now().toString(),
            title: newModule.title,
            description: newModule.description,
            type: newModule.type,
            duration: newModule.duration,
            content: newModule.content,
            order: modules.length + 1
        }

        setModules(prev => [...prev, module])
        setNewModule({
            title: "",
            description: "",
            type: "video",
            duration: 0,
            content: ""
        })
        toast.success("Module added successfully")
    }

    const removeModule = (moduleId: string) => {
        setModules(prev => prev.filter(m => m.id !== moduleId))
    }

    const reorderModules = (fromIndex: number, toIndex: number) => {
        const newModules = [...modules]
        const [movedModule] = newModules.splice(fromIndex, 1)
        newModules.splice(toIndex, 0, movedModule)

        // Update order
        newModules.forEach((module, index) => {
            module.order = index + 1
        })

        setModules(newModules)
    }

    const handleCreateCourse = async () => {
        if (!validateCourse()) {
            return
        }

        setCreating(true)

        try {
            const payload = {
                title: courseData.title,
                description: courseData.description,
                category: courseData.category,
                // Mark as course and pass course metadata
                isCourse: true,
                difficulty: courseData.difficulty,
                duration: `${courseData.estimatedDuration} hours`,
                tags: courseData.tags ? courseData.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
                learningOutcomes: courseData.objectives ? courseData.objectives.split('\n').map(s => s.trim()).filter(Boolean) : [],
                prerequisites: courseData.prerequisites ? courseData.prerequisites.split('\n').map(s => s.trim()).filter(Boolean) : [],
                modules: modules.map(m => ({
                    title: m.title,
                    description: m.description,
                    content: m.content,
                    order: m.order,
                    duration: m.duration ? `${m.duration} min` : undefined,
                })),
                status: "draft" as const,
            }

            const res = await fetch('/api/resources', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            if (!res.ok) {
                const data = await res.json().catch(() => ({}))
                throw new Error(data?.error || 'Failed to create course')
            }

            toast.success("Course created successfully!")
            router.push("/educator")

        } catch (error) {
            console.error('Error creating course:', error)
            toast.error("Failed to create course")
        } finally {
            setCreating(false)
        }
    }

    const getModuleIcon = (type: string) => {
        switch (type) {
            case "video":
                return <Video className="h-4 w-4" />
            case "document":
                return <FileText className="h-4 w-4" />
            case "quiz":
                return <Award className="h-4 w-4" />
            case "assignment":
                return <FileText className="h-4 w-4" />
            case "link":
                return <Link className="h-4 w-4" />
            default:
                return <FileText className="h-4 w-4" />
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

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading...</p>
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
                                        <h1 className="text-xl font-bold text-foreground">Create New Course</h1>
                                        <p className="text-xs text-muted-foreground">Build engaging learning experiences</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <Badge variant="outline" className="text-blue-600 border-blue-200">
                                    <BookOpen className="mr-1 h-3 w-3" />
                                    Educator
                                </Badge>
                                <Button
                                    variant="outline"
                                    onClick={() => setPreviewMode(!previewMode)}
                                >
                                    <Eye className="mr-2 h-4 w-4" />
                                    {previewMode ? "Edit" : "Preview"}
                                </Button>
                            </div>
                        </div>
                    </header>

                    <div className="flex-1 p-6">
                        <div className="max-w-4xl mx-auto">
                            {!previewMode ? (
                                <div className="space-y-6">
                                    {/* Course Basic Information */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Course Information</CardTitle>
                                            <CardDescription>Basic details about your course</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div>
                                                <Label htmlFor="title">Course Title</Label>
                                                <Input
                                                    id="title"
                                                    value={courseData.title}
                                                    onChange={(e) => setCourseData(prev => ({ ...prev, title: e.target.value }))}
                                                    placeholder="Enter course title"
                                                />
                                                {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
                                            </div>

                                            <div>
                                                <Label htmlFor="description">Course Description</Label>
                                                <Textarea
                                                    id="description"
                                                    value={courseData.description}
                                                    onChange={(e) => setCourseData(prev => ({ ...prev, description: e.target.value }))}
                                                    placeholder="Describe what students will learn in this course"
                                                    rows={4}
                                                />
                                                {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="category">Category</Label>
                                                    <Select
                                                        value={courseData.category}
                                                        onValueChange={(value) => setCourseData(prev => ({ ...prev, category: value }))}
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
                                                    {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category}</p>}
                                                </div>

                                                <div>
                                                    <Label htmlFor="difficulty">Difficulty Level</Label>
                                                    <Select
                                                        value={courseData.difficulty}
                                                        onValueChange={(value: "beginner" | "intermediate" | "advanced") =>
                                                            setCourseData(prev => ({ ...prev, difficulty: value }))
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="beginner">Beginner</SelectItem>
                                                            <SelectItem value="intermediate">Intermediate</SelectItem>
                                                            <SelectItem value="advanced">Advanced</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="duration">Estimated Duration (hours)</Label>
                                                    <Input
                                                        id="duration"
                                                        type="number"
                                                        min="1"
                                                        value={courseData.estimatedDuration}
                                                        onChange={(e) => setCourseData(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) }))}
                                                    />
                                                    {errors.estimatedDuration && <p className="text-xs text-red-600 mt-1">{errors.estimatedDuration}</p>}
                                                </div>

                                                <div>
                                                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                                                    <Input
                                                        id="tags"
                                                        value={courseData.tags}
                                                        onChange={(e) => setCourseData(prev => ({ ...prev, tags: e.target.value }))}
                                                        placeholder="e.g., python, beginner, programming"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <Label htmlFor="objectives">Learning Objectives</Label>
                                                <Textarea
                                                    id="objectives"
                                                    value={courseData.objectives}
                                                    onChange={(e) => setCourseData(prev => ({ ...prev, objectives: e.target.value }))}
                                                    placeholder="What will students be able to do after completing this course?"
                                                    rows={3}
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor="prerequisites">Prerequisites</Label>
                                                <Textarea
                                                    id="prerequisites"
                                                    value={courseData.prerequisites}
                                                    onChange={(e) => setCourseData(prev => ({ ...prev, prerequisites: e.target.value }))}
                                                    placeholder="What should students know before taking this course?"
                                                    rows={2}
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Course Modules */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Course Modules</CardTitle>
                                            <CardDescription>Structure your course content into modules</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-6">
                                            {/* Add New Module */}
                                            <div className="border rounded-lg p-4 space-y-4">
                                                <h4 className="font-semibold">Add New Module</h4>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <Label htmlFor="moduleTitle">Module Title</Label>
                                                        <Input
                                                            id="moduleTitle"
                                                            value={newModule.title}
                                                            onChange={(e) => setNewModule(prev => ({ ...prev, title: e.target.value }))}
                                                            placeholder="Enter module title"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="moduleType">Module Type</Label>
                                                        <Select
                                                            value={newModule.type}
                                                            onValueChange={(value: "video" | "document" | "quiz" | "assignment" | "link") =>
                                                                setNewModule(prev => ({ ...prev, type: value }))
                                                            }
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="video">Video</SelectItem>
                                                                <SelectItem value="document">Document</SelectItem>
                                                                <SelectItem value="quiz">Quiz</SelectItem>
                                                                <SelectItem value="assignment">Assignment</SelectItem>
                                                                <SelectItem value="link">External Link</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>

                                                <div>
                                                    <Label htmlFor="moduleDescription">Module Description</Label>
                                                    <Textarea
                                                        id="moduleDescription"
                                                        value={newModule.description}
                                                        onChange={(e) => setNewModule(prev => ({ ...prev, description: e.target.value }))}
                                                        placeholder="Describe what this module covers"
                                                        rows={2}
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <Label htmlFor="moduleDuration">Duration (minutes)</Label>
                                                        <Input
                                                            id="moduleDuration"
                                                            type="number"
                                                            min="1"
                                                            value={newModule.duration}
                                                            onChange={(e) => setNewModule(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="moduleContent">Content/URL</Label>
                                                        <Input
                                                            id="moduleContent"
                                                            value={newModule.content}
                                                            onChange={(e) => setNewModule(prev => ({ ...prev, content: e.target.value }))}
                                                            placeholder="Video URL, document link, or content"
                                                        />
                                                    </div>
                                                </div>

                                                <Button onClick={addModule} className="w-full">
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Add Module
                                                </Button>
                                            </div>

                                            {/* Modules List */}
                                            <div className="space-y-3">
                                                {modules.map((module, index) => (
                                                    <div key={module.id} className="border rounded-lg p-4">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                                                                    {module.order}
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    {getModuleIcon(module.type)}
                                                                    <div>
                                                                        <h4 className="font-medium">{module.title}</h4>
                                                                        <p className="text-sm text-muted-foreground">{module.description}</p>
                                                                        <div className="flex items-center gap-4 mt-1">
                                                                            <Badge variant="outline" className="text-xs">
                                                                                {module.type}
                                                                            </Badge>
                                                                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                                                <Clock className="h-3 w-3" />
                                                                                {module.duration} min
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => removeModule(module.id)}
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {errors.modules && <p className="text-xs text-red-600">{errors.modules}</p>}
                                        </CardContent>
                                    </Card>

                                    {/* Actions */}
                                    <div className="flex gap-4">
                                        <Button
                                            onClick={handleCreateCourse}
                                            disabled={creating}
                                            className="flex-1"
                                        >
                                            <Save className="mr-2 h-4 w-4" />
                                            {creating ? "Creating Course..." : "Create Course"}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => router.push("/educator")}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                /* Preview Mode */
                                <div className="space-y-6">
                                    <Card>
                                        <CardHeader>
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <CardTitle className="text-2xl">{courseData.title || "Course Title"}</CardTitle>
                                                    <CardDescription className="mt-2">
                                                        {courseData.description || "Course description will appear here"}
                                                    </CardDescription>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Badge className={getDifficultyColor(courseData.difficulty)}>
                                                        {courseData.difficulty}
                                                    </Badge>
                                                    <Badge variant="outline">
                                                        {courseData.estimatedDuration}h
                                                    </Badge>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-6">
                                            {courseData.objectives && (
                                                <div>
                                                    <h3 className="font-semibold mb-2">Learning Objectives</h3>
                                                    <p className="text-muted-foreground">{courseData.objectives}</p>
                                                </div>
                                            )}

                                            {courseData.prerequisites && (
                                                <div>
                                                    <h3 className="font-semibold mb-2">Prerequisites</h3>
                                                    <p className="text-muted-foreground">{courseData.prerequisites}</p>
                                                </div>
                                            )}

                                            {courseData.tags && (
                                                <div>
                                                    <h3 className="font-semibold mb-2">Tags</h3>
                                                    <div className="flex gap-2 flex-wrap">
                                                        {courseData.tags.split(',').map((tag, index) => (
                                                            <Badge key={index} variant="secondary">
                                                                {tag.trim()}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            <div>
                                                <h3 className="font-semibold mb-4">Course Modules ({modules.length})</h3>
                                                <div className="space-y-3">
                                                    {modules.map((module) => (
                                                        <div key={module.id} className="border rounded-lg p-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                                                                    {module.order}
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    {getModuleIcon(module.type)}
                                                                    <div>
                                                                        <h4 className="font-medium">{module.title}</h4>
                                                                        <p className="text-sm text-muted-foreground">{module.description}</p>
                                                                        <div className="flex items-center gap-4 mt-1">
                                                                            <Badge variant="outline" className="text-xs">
                                                                                {module.type}
                                                                            </Badge>
                                                                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                                                <Clock className="h-3 w-3" />
                                                                                {module.duration} min
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </RoleGuard>
    )
}
