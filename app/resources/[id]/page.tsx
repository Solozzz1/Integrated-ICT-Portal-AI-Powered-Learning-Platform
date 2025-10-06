"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    BookOpen,
    Clock,
    Download,
    Play,
    Star,
    Users,
    Video,
    FileText,
    Code,
    CheckCircle,
    Lock,
    Calendar,
    MessageSquare,
    Share2,
    Bookmark,
    Award,
    Target,
    BarChart3
} from "lucide-react"

interface CourseModule {
    id: string
    title: string
    description: string
    duration: string
    type: "video" | "reading" | "quiz" | "assignment"
    isCompleted: boolean
    isLocked: boolean
    order: number
}

interface Course {
    id: string
    title: string
    description: string
    category: string
    difficulty: "beginner" | "intermediate" | "advanced"
    duration: string
    rating: number
    enrollments: number
    tags: string[]
    thumbnail: string
    isEnrolled: boolean
    enrollmentProgress: number
    modules: CourseModule[]
    prerequisites: string[]
    learningOutcomes: string[]
    instructor: {
        name: string
        bio: string
        avatar: string
    }
}

export default function CourseDetailPage({ params }: { params: { id: string } }) {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [course, setCourse] = useState<Course | null>(null)
    const [loading, setLoading] = useState(true)
    const [enrolling, setEnrolling] = useState(false)

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login")
        }
    }, [user, isLoading, router])

    useEffect(() => {
        if (user) {
            loadCourse()
        }
    }, [user, params.id])

    const loadCourse = async () => {
        try {
            setLoading(true)

            // Mock course data - in real app, fetch from API
            const mockCourse: Course = {
                id: params.id,
                title: "Python Programming Fundamentals",
                description: "Master the basics of Python programming with hands-on exercises and real-world projects. This comprehensive course covers everything from basic syntax to object-oriented programming, data structures, and file handling.",
                category: "Programming",
                difficulty: "intermediate",
                duration: "12 hours",
                rating: 4.9,
                enrollments: 892,
                tags: ["python", "programming", "coding", "beginners"],
                thumbnail: "/placeholder.jpg",
                isEnrolled: false,
                enrollmentProgress: 0,
                prerequisites: ["Basic computer skills", "Understanding of programming concepts"],
                learningOutcomes: [
                    "Write Python programs from scratch",
                    "Understand object-oriented programming",
                    "Work with data structures and algorithms",
                    "Handle files and exceptions",
                    "Build real-world Python applications"
                ],
                instructor: {
                    name: "Dr. Sarah Moyo",
                    bio: "Senior Software Engineer with 10+ years of experience in Python development and teaching.",
                    avatar: "/placeholder-avatar.jpg"
                },
                modules: [
                    {
                        id: "1",
                        title: "Introduction to Python",
                        description: "Learn the basics of Python syntax and environment setup",
                        duration: "45 minutes",
                        type: "video",
                        isCompleted: false,
                        isLocked: false,
                        order: 1
                    },
                    {
                        id: "2",
                        title: "Variables and Data Types",
                        description: "Understanding Python data types and variable assignment",
                        duration: "30 minutes",
                        type: "reading",
                        isCompleted: false,
                        isLocked: true,
                        order: 2
                    },
                    {
                        id: "3",
                        title: "Control Structures",
                        description: "Learn about loops, conditionals, and program flow",
                        duration: "60 minutes",
                        type: "video",
                        isCompleted: false,
                        isLocked: true,
                        order: 3
                    },
                    {
                        id: "4",
                        title: "Functions and Modules",
                        description: "Creating reusable code with functions and modules",
                        duration: "75 minutes",
                        type: "video",
                        isCompleted: false,
                        isLocked: true,
                        order: 4
                    },
                    {
                        id: "5",
                        title: "Object-Oriented Programming",
                        description: "Introduction to classes, objects, and inheritance",
                        duration: "90 minutes",
                        type: "video",
                        isCompleted: false,
                        isLocked: true,
                        order: 5
                    },
                    {
                        id: "6",
                        title: "Final Project",
                        description: "Build a complete Python application",
                        duration: "120 minutes",
                        type: "assignment",
                        isCompleted: false,
                        isLocked: true,
                        order: 6
                    }
                ]
            }

            setCourse(mockCourse)
        } catch (error) {
            console.error("Error loading course:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleEnroll = async () => {
        if (!course || enrolling) return

        try {
            setEnrolling(true)

            // Simulate enrollment API call
            await new Promise(resolve => setTimeout(resolve, 1000))

            setCourse(prev => prev ? { ...prev, isEnrolled: true } : null)

            // Redirect to course content
            router.push(`/resources/${course.id}/learn`)
        } catch (error) {
            console.error("Error enrolling in course:", error)
        } finally {
            setEnrolling(false)
        }
    }

    const getModuleIcon = (type: string) => {
        switch (type) {
            case "video":
                return <Video className="h-4 w-4" />
            case "reading":
                return <FileText className="h-4 w-4" />
            case "quiz":
                return <BookOpen className="h-4 w-4" />
            case "assignment":
                return <Code className="h-4 w-4" />
            default:
                return <BookOpen className="h-4 w-4" />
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

    if (loading || !course) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading course...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b border-border bg-card">
                <div className="flex h-16 items-center justify-between px-6">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" onClick={() => router.push("/resources")}>
                            ← Back to Resources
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
                                <h1 className="text-xl font-bold text-foreground">Course Details</h1>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Course Header */}
                        <Card>
                            <div className="aspect-video relative overflow-hidden rounded-t-lg">
                                <img
                                    src={course.thumbnail}
                                    alt={course.title}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-4 left-4">
                                    <Badge className={getDifficultyColor(course.difficulty)}>
                                        {course.difficulty}
                                    </Badge>
                                </div>
                                <div className="absolute top-4 right-4">
                                    <Badge variant="secondary" className="flex items-center gap-1">
                                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                        {course.rating}
                                    </Badge>
                                </div>
                            </div>

                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-2xl">{course.title}</CardTitle>
                                        <CardDescription className="mt-2 text-base">
                                            {course.description}
                                        </CardDescription>
                                    </div>
                                    <div className="flex gap-2 ml-4">
                                        <Button variant="outline" size="sm">
                                            <Share2 className="h-4 w-4" />
                                        </Button>
                                        <Button variant="outline" size="sm">
                                            <Bookmark className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2 mt-4">
                                    {course.tags.map((tag) => (
                                        <Badge key={tag} variant="outline" className="text-xs">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                            </CardHeader>
                        </Card>

                        {/* Course Content */}
                        <Tabs defaultValue="overview" className="w-full">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="modules">Modules</TabsTrigger>
                                <TabsTrigger value="instructor">Instructor</TabsTrigger>
                                <TabsTrigger value="reviews">Reviews</TabsTrigger>
                            </TabsList>

                            <TabsContent value="overview" className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Target className="h-5 w-5" />
                                            Learning Outcomes
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-2">
                                            {course.learningOutcomes.map((outcome, index) => (
                                                <li key={index} className="flex items-start gap-2">
                                                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                                    <span className="text-sm">{outcome}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <BookOpen className="h-5 w-5" />
                                            Prerequisites
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-2">
                                            {course.prerequisites.map((prereq, index) => (
                                                <li key={index} className="flex items-start gap-2">
                                                    <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                                    <span className="text-sm">{prereq}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="modules" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <BookOpen className="h-5 w-5" />
                                            Course Modules
                                        </CardTitle>
                                        <CardDescription>
                                            {course.modules.length} modules • {course.duration} total
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {course.modules.map((module, index) => (
                                            <div
                                                key={module.id}
                                                className={`flex items-center gap-4 p-4 rounded-lg border ${module.isCompleted
                                                        ? "bg-green-50 border-green-200"
                                                        : module.isLocked
                                                            ? "bg-gray-50 border-gray-200"
                                                            : "bg-white border-border hover:border-primary/50"
                                                    }`}
                                            >
                                                <div className="flex-shrink-0">
                                                    {module.isCompleted ? (
                                                        <CheckCircle className="h-6 w-6 text-green-500" />
                                                    ) : module.isLocked ? (
                                                        <Lock className="h-6 w-6 text-gray-400" />
                                                    ) : (
                                                        <div className="h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                                                            {module.order}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex-1">
                                                    <h4 className="font-medium">{module.title}</h4>
                                                    <p className="text-sm text-muted-foreground mt-1">
                                                        {module.description}
                                                    </p>
                                                    <div className="flex items-center gap-4 mt-2">
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            {getModuleIcon(module.type)}
                                                            {module.type}
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Clock className="h-3 w-3" />
                                                            {module.duration}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex-shrink-0">
                                                    <Button
                                                        size="sm"
                                                        disabled={module.isLocked}
                                                        variant={module.isCompleted ? "outline" : "default"}
                                                    >
                                                        {module.isCompleted ? (
                                                            "Completed"
                                                        ) : module.isLocked ? (
                                                            "Locked"
                                                        ) : (
                                                            <>
                                                                <Play className="h-3 w-3 mr-1" />
                                                                Start
                                                            </>
                                                        )}
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="instructor" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Users className="h-5 w-5" />
                                            Meet Your Instructor
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-start gap-4">
                                            <img
                                                src={course.instructor.avatar}
                                                alt={course.instructor.name}
                                                className="w-16 h-16 rounded-full object-cover"
                                            />
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-lg">{course.instructor.name}</h3>
                                                <p className="text-muted-foreground mt-2">{course.instructor.bio}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="reviews" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <MessageSquare className="h-5 w-5" />
                                            Student Reviews
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-center py-8">
                                            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <p className="text-muted-foreground">No reviews yet</p>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Be the first to review this course!
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Enrollment Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Start Learning</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Duration</span>
                                    <span className="font-medium">{course.duration}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Difficulty</span>
                                    <Badge className={getDifficultyColor(course.difficulty)}>
                                        {course.difficulty}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Students</span>
                                    <span className="font-medium">{course.enrollments.toLocaleString()}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Rating</span>
                                    <div className="flex items-center gap-1">
                                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                        <span className="font-medium">{course.rating}</span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t">
                                    {course.isEnrolled ? (
                                        <Button
                                            className="w-full"
                                            onClick={() => router.push(`/resources/${course.id}/learn`)}
                                        >
                                            <Play className="mr-2 h-4 w-4" />
                                            Continue Learning
                                        </Button>
                                    ) : (
                                        <Button
                                            className="w-full"
                                            onClick={handleEnroll}
                                            disabled={enrolling}
                                        >
                                            {enrolling ? (
                                                "Enrolling..."
                                            ) : (
                                                <>
                                                    <BookOpen className="mr-2 h-4 w-4" />
                                                    Enroll Now
                                                </>
                                            )}
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Course Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5" />
                                    Course Statistics
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Modules</span>
                                    <span className="font-medium">{course.modules.length}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Completion Rate</span>
                                    <span className="font-medium">87%</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Average Time</span>
                                    <span className="font-medium">10.5 hours</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Last Updated</span>
                                    <span className="font-medium">2 weeks ago</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}