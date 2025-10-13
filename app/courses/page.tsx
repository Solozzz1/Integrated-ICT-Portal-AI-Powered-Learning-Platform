"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Clock, Users, Star, Search, Play, CheckCircle, TrendingUp } from "lucide-react"
import { toast } from "sonner"

interface Course {
    id: string
    title: string
    description: string
    category: string
    difficulty: string
    duration: string
    fileUrl: string
    fileType: string
    tags: string[]
    status: string
    uploadedBy: {
        name: string
    }
    enrollments: any[]
    courseModules: any[]
    isEnrolled?: boolean
    enrollmentProgress?: number
}

export default function CoursesPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [courses, setCourses] = useState<Course[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [difficultyFilter, setDifficultyFilter] = useState("all")
    const [myEnrollments, setMyEnrollments] = useState<any[]>([])

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login")
        } else if (user) {
            loadCourses()
            loadEnrollments()
        }
    }, [user, isLoading])

    const loadCourses = async () => {
        try {
            setLoading(true)
            const res = await fetch('/api/resources?status=published&type=course')
            if (res.ok) {
                const data = await res.json()
                const coursesData = data.resources.filter((r: any) => r.isCourse || r.category === 'course')
                setCourses(coursesData)
            }
        } catch (error) {
            console.error('Failed to load courses:', error)
            toast.error("Failed to load courses")
        } finally {
            setLoading(false)
        }
    }

    const loadEnrollments = async () => {
        try {
            const res = await fetch('/api/enrollments')
            if (res.ok) {
                const data = await res.json()
                setMyEnrollments(data.enrollments || [])
            }
        } catch (error) {
            console.error('Failed to load enrollments:', error)
        }
    }

    const handleEnroll = async (courseId: string) => {
        try {
            const res = await fetch('/api/enrollments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ resourceId: courseId })
            })

            if (res.ok) {
                toast.success("Successfully enrolled in course!")
                loadEnrollments()
                router.push(`/courses/${courseId}`)
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to enroll in course")
            }
        } catch (error) {
            console.error('Enrollment error:', error)
            toast.error("Failed to enroll in course")
        }
    }

    const isEnrolled = (courseId: string) => {
        return myEnrollments.some(e => e.resourceId === courseId)
    }

    const getEnrollmentProgress = (courseId: string) => {
        const enrollment = myEnrollments.find(e => e.resourceId === courseId)
        return enrollment?.progress || 0
    }

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.description?.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = categoryFilter === "all" || course.category === categoryFilter
        const matchesDifficulty = difficultyFilter === "all" || course.difficulty === difficultyFilter
        return matchesSearch && matchesCategory && matchesDifficulty
    })

    const categories = Array.from(new Set(courses.map(c => c.category)))
    const difficulties = ["beginner", "intermediate", "advanced"]

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case "beginner": return "bg-green-100 text-green-800"
            case "intermediate": return "bg-yellow-100 text-yellow-800"
            case "advanced": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="animate-pulse space-y-4">
                        <div className="h-12 bg-gray-200 rounded w-1/3"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="h-80 bg-gray-200 rounded"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2">Available Courses</h1>
                    <p className="text-muted-foreground">Explore and enroll in courses to enhance your ICT skills</p>
                </div>

                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search courses..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger className="w-full md:w-48">
                            <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Categories</SelectItem>
                            {categories.map(cat => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                        <SelectTrigger className="w-full md:w-48">
                            <SelectValue placeholder="Difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Levels</SelectItem>
                            {difficulties.map(diff => (
                                <SelectItem key={diff} value={diff}>{diff.charAt(0).toUpperCase() + diff.slice(1)}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Courses Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCourses.map((course) => {
                        const enrolled = isEnrolled(course.id)
                        const progress = getEnrollmentProgress(course.id)
                        const moduleCount = course.courseModules?.length || 0

                        return (
                            <Card key={course.id} className="flex flex-col hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge>{course.category}</Badge>
                                        <Badge className={getDifficultyColor(course.difficulty || 'beginner')}>
                                            {course.difficulty || 'beginner'}
                                        </Badge>
                                        {enrolled && (
                                            <Badge variant="outline" className="bg-blue-50 text-blue-700">
                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                Enrolled
                                            </Badge>
                                        )}
                                    </div>
                                    <CardTitle className="text-xl line-clamp-2">{course.title}</CardTitle>
                                    <CardDescription className="line-clamp-3">{course.description}</CardDescription>
                                </CardHeader>

                                <CardContent className="flex-1 flex flex-col justify-between">
                                    <div className="space-y-4 mb-4">
                                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-4 w-4" />
                                                {course.duration || "Self-paced"}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <BookOpen className="h-4 w-4" />
                                                {moduleCount} modules
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <Users className="h-4 w-4" />
                                                {course.enrollments?.length || 0} enrolled
                                            </div>
                                            <div className="text-xs">By {course.uploadedBy?.name || 'Admin'}</div>
                                        </div>

                                        {enrolled && progress > 0 && (
                                            <div className="space-y-1">
                                                <div className="flex justify-between text-xs">
                                                    <span>Progress</span>
                                                    <span>{progress}%</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-blue-600 h-2 rounded-full transition-all"
                                                        style={{ width: `${progress}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {course.tags && course.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {course.tags.slice(0, 3).map((tag, i) => (
                                                    <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex gap-2">
                                        {enrolled ? (
                                            <Button className="flex-1" onClick={() => router.push(`/courses/${course.id}`)}>
                                                <Play className="h-4 w-4 mr-2" />
                                                Continue Learning
                                            </Button>
                                        ) : (
                                            <>
                                                <Button className="flex-1" onClick={() => handleEnroll(course.id)}>
                                                    Enroll Now
                                                </Button>
                                                <Button variant="outline" onClick={() => router.push(`/courses/${course.id}`)}>
                                                    Preview
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>

                {filteredCourses.length === 0 && (
                    <div className="text-center py-12">
                        <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-xl font-medium mb-2">No courses found</h3>
                        <p className="text-muted-foreground">Try adjusting your search or filters</p>
                    </div>
                )}
            </div>
        </div>
    )
}

