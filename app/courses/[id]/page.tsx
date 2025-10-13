"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/components/auth/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
    BookOpen, Clock, Users, Download, FileText, Video, ImageIcon,
    Play, CheckCircle, ChevronLeft, TrendingUp, Award, Target
} from "lucide-react"
import { toast } from "sonner"

interface CourseModule {
    id: string
    title: string
    description: string
    content: string
    order: number
    duration: string
}

interface Course {
    id: string
    title: string
    description: string
    category: string
    difficulty: string
    duration: string
    fileUrl: string
    fileType: string
    fileName: string
    fileSize: number
    tags: string[]
    prerequisites: string[]
    learningOutcomes: string[]
    uploadedBy: {
        name: string
        email: string
    }
    enrollments: any[]
    courseModules: CourseModule[]
    status: string
}

export default function CourseDetailPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const params = useParams()
    const [course, setCourse] = useState<Course | null>(null)
    const [loading, setLoading] = useState(true)
    const [enrollment, setEnrollment] = useState<any>(null)
    const [activeModule, setActiveModule] = useState<string | null>(null)

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login")
        } else if (user) {
            loadCourse()
            checkEnrollment()
        }
    }, [user, isLoading, params.id])

    const loadCourse = async () => {
        try {
            setLoading(true)
            const res = await fetch(`/api/resources/${params.id}`)
            if (res.ok) {
                const data = await res.json()
                setCourse(data.resource)
            } else {
                toast.error("Course not found")
                router.push("/courses")
            }
        } catch (error) {
            console.error('Failed to load course:', error)
            toast.error("Failed to load course")
        } finally {
            setLoading(false)
        }
    }

    const checkEnrollment = async () => {
        try {
            const res = await fetch('/api/enrollments')
            if (res.ok) {
                const data = await res.json()
                const userEnrollment = data.enrollments.find((e: any) => e.resourceId === params.id)
                setEnrollment(userEnrollment || null)
            }
        } catch (error) {
            console.error('Failed to check enrollment:', error)
        }
    }

    const handleEnroll = async () => {
        try {
            const res = await fetch('/api/enrollments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ resourceId: params.id })
            })

            if (res.ok) {
                toast.success("Successfully enrolled!")
                checkEnrollment()
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to enroll")
            }
        } catch (error) {
            console.error('Enrollment error:', error)
            toast.error("Failed to enroll in course")
        }
    }

    const handleDownloadResource = async () => {
        if (!course) return

        console.log('Downloading course material:', {
            courseId: course.id,
            fileUrl: course.fileUrl,
            fileType: course.fileType,
            enrolled: !!enrollment
        })

        try {
            // Check enrollment and track download
            const response = await fetch(`/api/courses/${course.id}/download`, {
                method: "POST",
            })

            if (!response.ok) {
                const error = await response.json()
                if (error.enrollmentRequired) {
                    toast.error("Please enroll in the course to download materials")
                    return
                }
                throw new Error(error.error || "Download failed")
            }

            // Download file
            if (course.fileUrl) {
                // Open in new tab for viewing/downloading
                window.open(course.fileUrl, "_blank")
                toast.success("Download started! Check your downloads folder.")
            } else {
                toast.error("No downloadable file available for this course")
            }
        } catch (error) {
            console.error("Download failed:", error)
            toast.error(error instanceof Error ? error.message : "Failed to download resource")
        }
    }

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case "beginner": return "bg-green-100 text-green-800"
            case "intermediate": return "bg-yellow-100 text-yellow-800"
            case "advanced": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    const getFileIcon = () => {
        if (!course) return <FileText className="h-5 w-5" />
        if (course.fileType?.startsWith("video/")) return <Video className="h-5 w-5 text-blue-600" />
        if (course.fileType?.includes("pdf")) return <FileText className="h-5 w-5 text-red-600" />
        if (course.fileType?.startsWith("image/")) return <ImageIcon className="h-5 w-5 text-green-600" />
        return <FileText className="h-5 w-5 text-gray-600" />
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-6xl mx-auto">
                    <div className="animate-pulse space-y-4">
                        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                        <div className="h-64 bg-gray-200 rounded"></div>
                        <div className="h-96 bg-gray-200 rounded"></div>
                    </div>
                </div>
            </div>
        )
    }

    if (!course) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-6xl mx-auto text-center py-12">
                    <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Course Not Found</h2>
                    <Button onClick={() => router.push("/courses")}>Back to Courses</Button>
                </div>
            </div>
        )
    }

    const isVideo = course.fileType?.startsWith("video/")
    const sortedModules = course.courseModules?.sort((a, b) => a.order - b.order) || []

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-6xl mx-auto">
                <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Back to Courses
                </Button>

                {/* Course Header */}
                <Card className="mb-6">
                    <CardHeader>
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-3">
                                    <Badge>{course.category}</Badge>
                                    <Badge className={getDifficultyColor(course.difficulty || 'beginner')}>
                                        {course.difficulty || 'beginner'}
                                    </Badge>
                                    {enrollment && (
                                        <Badge variant="outline" className="bg-blue-50 text-blue-700">
                                            <CheckCircle className="h-3 w-3 mr-1" />
                                            Enrolled
                                        </Badge>
                                    )}
                                </div>
                                <h1 className="text-3xl md:text-4xl font-bold mb-3">{course.title}</h1>
                                <p className="text-lg text-muted-foreground mb-4">{course.description}</p>

                                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                                    <div className="flex items-center gap-1">
                                        <Clock className="h-4 w-4" />
                                        {course.duration || "Self-paced"}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <BookOpen className="h-4 w-4" />
                                        {sortedModules.length} modules
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Users className="h-4 w-4" />
                                        {course.enrollments?.length || 0} enrolled
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Award className="h-4 w-4" />
                                        By {course.uploadedBy?.name || 'Admin'}
                                    </div>
                                </div>

                                {enrollment && enrollment.progress > 0 && (
                                    <div className="space-y-2 mb-4">
                                        <div className="flex justify-between text-sm">
                                            <span className="font-medium">Your Progress</span>
                                            <span className="text-blue-600">{enrollment.progress}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-3">
                                            <div
                                                className="bg-blue-600 h-3 rounded-full transition-all"
                                                style={{ width: `${enrollment.progress}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-2">
                                    {enrollment ? (
                                        <>
                                            <Button size="lg" onClick={() => setActiveModule(sortedModules[0]?.id || null)}>
                                                <Play className="h-5 w-5 mr-2" />
                                                Continue Learning
                                            </Button>
                                            <Button size="lg" variant="outline" onClick={handleDownloadResource}>
                                                <Download className="h-5 w-5 mr-2" />
                                                Download Resources
                                            </Button>
                                        </>
                                    ) : (
                                        <Button size="lg" onClick={handleEnroll}>
                                            Enroll Now - Free
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* Course Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <Tabs defaultValue="overview">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                                <TabsTrigger value="resources">Resources</TabsTrigger>
                            </TabsList>

                            <TabsContent value="overview" className="space-y-4">
                                {course.learningOutcomes && course.learningOutcomes.length > 0 && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Target className="h-5 w-5" />
                                                What You'll Learn
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-2">
                                                {course.learningOutcomes.map((outcome, i) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                                                        <span>{outcome}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                    </Card>
                                )}

                                {course.prerequisites && course.prerequisites.length > 0 && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Prerequisites</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="list-disc list-inside space-y-1">
                                                {course.prerequisites.map((prereq, i) => (
                                                    <li key={i}>{prereq}</li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                    </Card>
                                )}

                                {course.tags && course.tags.length > 0 && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Course Tags</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex flex-wrap gap-2">
                                                {course.tags.map((tag, i) => (
                                                    <Badge key={i} variant="secondary">{tag}</Badge>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </TabsContent>

                            <TabsContent value="curriculum">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Course Modules</CardTitle>
                                        <CardDescription>
                                            {sortedModules.length} modules • {course.duration || 'Self-paced'}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        {enrollment ? (
                                            <Accordion type="single" collapsible className="w-full">
                                                {sortedModules.map((module, index) => (
                                                    <AccordionItem key={module.id} value={module.id}>
                                                        <AccordionTrigger>
                                                            <div className="flex items-center gap-3 text-left">
                                                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                                                                    {index + 1}
                                                                </div>
                                                                <div className="flex-1">
                                                                    <div className="font-medium">{module.title}</div>
                                                                    {module.duration && (
                                                                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                                                                            <Clock className="h-3 w-3" />
                                                                            {module.duration}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </AccordionTrigger>
                                                        <AccordionContent>
                                                            <div className="pl-11 space-y-3">
                                                                <p className="text-sm text-muted-foreground">{module.description}</p>
                                                                <div
                                                                    className="prose prose-sm max-w-none"
                                                                    dangerouslySetInnerHTML={{ __html: module.content }}
                                                                />
                                                                <Button size="sm" onClick={() => setActiveModule(module.id)}>
                                                                    <Play className="h-4 w-4 mr-2" />
                                                                    Start Module
                                                                </Button>
                                                            </div>
                                                        </AccordionContent>
                                                    </AccordionItem>
                                                ))}
                                            </Accordion>
                                        ) : (
                                            <div className="space-y-3">
                                                {sortedModules.map((module, index) => (
                                                    <div key={module.id} className="flex items-center gap-3 p-3 border rounded-lg bg-gray-50">
                                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium">
                                                            {index + 1}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="font-medium">{module.title}</div>
                                                            {module.duration && (
                                                                <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                                                                    <Clock className="h-3 w-3" />
                                                                    {module.duration}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                                <div className="text-center py-4">
                                                    <p className="text-sm text-muted-foreground mb-3">Enroll to access all modules</p>
                                                    <Button onClick={handleEnroll}>Enroll Now</Button>
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="resources">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Downloadable Resources</CardTitle>
                                        <CardDescription>
                                            All course materials are available for download to enrolled students, educators, and citizens
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        {enrollment ? (
                                            <div className="space-y-4">
                                                {/* Download Notice */}
                                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                                    <div className="flex items-start gap-3">
                                                        <Download className="h-5 w-5 text-blue-600 mt-0.5" />
                                                        <div>
                                                            <h4 className="font-medium text-blue-900 mb-1">Full Download Access</h4>
                                                            <p className="text-sm text-blue-700">
                                                                As an enrolled user, you can download all course materials including PDFs, videos, documents, and images for offline learning.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Main Course File */}
                                                {course.fileUrl && (
                                                    <div>
                                                        <h4 className="font-medium mb-3">Main Course Material</h4>
                                                        <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 bg-white">
                                                            <div className="flex items-center gap-3">
                                                                {getFileIcon()}
                                                                <div>
                                                                    <div className="font-medium">{course.fileName || course.title}</div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {course.fileType || 'File'}
                                                                        {course.fileSize && ` • ${(course.fileSize / 1024 / 1024).toFixed(2)} MB`}
                                                                    </div>
                                                                    <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                                                                        <CheckCircle className="h-3 w-3" />
                                                                        Available for all user types
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex gap-2">
                                                                <Button size="sm" onClick={handleDownloadResource}>
                                                                    <Download className="h-4 w-4 mr-2" />
                                                                    Download
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Video Player */}
                                                {isVideo && course.fileUrl && (
                                                    <div>
                                                        <h4 className="font-medium mb-3">Watch Online</h4>
                                                        <div className="rounded-lg border overflow-hidden">
                                                            <video controls className="w-full">
                                                                <source src={course.fileUrl} type={course.fileType} />
                                                                Your browser does not support the video tag.
                                                            </video>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground mt-2">
                                                            💡 Tip: You can also download this video for offline viewing using the button above
                                                        </p>
                                                    </div>
                                                )}

                                                {/* PDF Preview */}
                                                {course.fileType?.includes('pdf') && course.fileUrl && (
                                                    <div>
                                                        <h4 className="font-medium mb-3">Document Preview</h4>
                                                        <div className="border rounded-lg p-4 bg-gray-50">
                                                            <div className="text-center">
                                                                <FileText className="h-12 w-12 text-red-600 mx-auto mb-3" />
                                                                <p className="text-sm text-muted-foreground mb-3">
                                                                    PDF Document • Click download to view in your browser or save locally
                                                                </p>
                                                                <Button onClick={handleDownloadResource}>
                                                                    <Download className="h-4 w-4 mr-2" />
                                                                    Open PDF
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Module Content Notice */}
                                                {sortedModules.length > 0 && (
                                                    <div className="border-t pt-4">
                                                        <h4 className="font-medium mb-2">Module Content</h4>
                                                        <p className="text-sm text-muted-foreground">
                                                            📚 {sortedModules.length} learning modules are available in the Curriculum tab.
                                                            Module content is displayed online for interactive learning.
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Download Statistics */}
                                                <div className="border-t pt-4">
                                                    <div className="text-xs text-muted-foreground">
                                                        📊 This course has been downloaded {course.enrollments?.length || 0} times by enrolled learners
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-center py-12">
                                                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg max-w-md mx-auto">
                                                    <div className="flex items-center gap-2 text-yellow-800 mb-2">
                                                        <FileText className="h-5 w-5" />
                                                        <span className="font-medium">Enrollment Required</span>
                                                    </div>
                                                    <p className="text-sm text-yellow-700">
                                                        Enroll in this course to access all downloadable materials including PDFs, videos, and documents.
                                                        All user types (students, educators, citizens) have full download access.
                                                    </p>
                                                </div>
                                                <Button size="lg" onClick={handleEnroll} className="mt-4">
                                                    Enroll Now - Free Access
                                                </Button>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Course Stats</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">Students Enrolled</span>
                                    <span className="font-medium">{course.enrollments?.length || 0}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">Difficulty</span>
                                    <Badge className={getDifficultyColor(course.difficulty || 'beginner')} variant="outline">
                                        {course.difficulty || 'beginner'}
                                    </Badge>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">Duration</span>
                                    <span className="font-medium">{course.duration || 'Self-paced'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">Modules</span>
                                    <span className="font-medium">{sortedModules.length}</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Instructor</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                        <span className="text-lg font-semibold">
                                            {course.uploadedBy?.name?.charAt(0) || 'A'}
                                        </span>
                                    </div>
                                    <div>
                                        <div className="font-medium">{course.uploadedBy?.name || 'Admin'}</div>
                                        <div className="text-xs text-muted-foreground">{course.uploadedBy?.email}</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}

