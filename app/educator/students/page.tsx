"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RoleGuard } from "@/components/auth/role-guard"
import Sidebar from "@/components/navigation/sidebar"
import {
    Users,
    Search,
    User,
    Mail,
    Calendar,
    BookOpen,
    TrendingUp,
    Award,
    Clock,
    CheckCircle,
    AlertCircle,
    MessageSquare,
    BarChart3
} from "lucide-react"

interface Student {
    id: string
    name: string
    email: string
    enrolledAt: string
    lastActive: string
    coursesEnrolled: number
    coursesCompleted: number
    progress: number
    engagement: number
    status: "active" | "inactive" | "at_risk"
}

interface CourseProgress {
    courseId: string
    courseName: string
    progress: number
    lastAccessed: string
    status: "not_started" | "in_progress" | "completed"
}

export default function EducatorStudentsPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [students, setStudents] = useState<Student[]>([])
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
    const [studentProgress, setStudentProgress] = useState<CourseProgress[]>([])
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        totalStudents: 0,
        activeStudents: 0,
        atRiskStudents: 0,
        averageProgress: 0
    })

    useEffect(() => {
        if (!isLoading && user && user.role === "educator") {
            loadStudents()
        }
    }, [user, isLoading])

    const loadStudents = async () => {
        try {
            setLoading(true)

            // Mock data for now - in real implementation, this would come from API
            const mockStudents: Student[] = [
                {
                    id: "1",
                    name: "John Moyo",
                    email: "john.moyo@student.ict.gov.zw",
                    enrolledAt: "2024-01-15",
                    lastActive: "2024-01-20",
                    coursesEnrolled: 3,
                    coursesCompleted: 1,
                    progress: 75,
                    engagement: 85,
                    status: "active"
                },
                {
                    id: "2",
                    name: "Sarah Chidza",
                    email: "sarah.chidza@student.ict.gov.zw",
                    enrolledAt: "2024-01-10",
                    lastActive: "2024-01-18",
                    coursesEnrolled: 2,
                    coursesCompleted: 0,
                    progress: 45,
                    engagement: 92,
                    status: "active"
                },
                {
                    id: "3",
                    name: "Peter Mupfumira",
                    email: "peter.mupfumira@student.ict.gov.zw",
                    enrolledAt: "2024-01-05",
                    lastActive: "2024-01-12",
                    coursesEnrolled: 4,
                    coursesCompleted: 2,
                    progress: 60,
                    engagement: 45,
                    status: "at_risk"
                },
                {
                    id: "4",
                    name: "Grace Ncube",
                    email: "grace.ncube@student.ict.gov.zw",
                    enrolledAt: "2024-01-08",
                    lastActive: "2024-01-15",
                    coursesEnrolled: 2,
                    coursesCompleted: 1,
                    progress: 80,
                    engagement: 78,
                    status: "active"
                },
                {
                    id: "5",
                    name: "Tendai Sibanda",
                    email: "tendai.sibanda@student.ict.gov.zw",
                    enrolledAt: "2024-01-12",
                    lastActive: "2024-01-19",
                    coursesEnrolled: 3,
                    coursesCompleted: 0,
                    progress: 30,
                    engagement: 55,
                    status: "at_risk"
                }
            ]

            const mockProgress: CourseProgress[] = [
                {
                    courseId: "1",
                    courseName: "Python Fundamentals",
                    progress: 75,
                    lastAccessed: "2024-01-20",
                    status: "in_progress"
                },
                {
                    courseId: "2",
                    courseName: "Web Development Basics",
                    progress: 45,
                    lastAccessed: "2024-01-18",
                    status: "in_progress"
                },
                {
                    courseId: "3",
                    courseName: "Cybersecurity Essentials",
                    progress: 100,
                    lastAccessed: "2024-01-15",
                    status: "completed"
                }
            ]

            setStudents(mockStudents)
            setStudentProgress(mockProgress)

            // Calculate stats
            setStats({
                totalStudents: mockStudents.length,
                activeStudents: mockStudents.filter(s => s.status === "active").length,
                atRiskStudents: mockStudents.filter(s => s.status === "at_risk").length,
                averageProgress: Math.round(mockStudents.reduce((sum, s) => sum + s.progress, 0) / mockStudents.length)
            })
        } catch (error) {
            console.error('Error loading students:', error)
        } finally {
            setLoading(false)
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800"
            case "at_risk":
                return "bg-yellow-100 text-yellow-800"
            case "inactive":
                return "bg-gray-100 text-gray-800"
            default:
                return "bg-gray-100 text-gray-800"
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "active":
                return <CheckCircle className="h-3 w-3" />
            case "at_risk":
                return <AlertCircle className="h-3 w-3" />
            case "inactive":
                return <Clock className="h-3 w-3" />
            default:
                return <Clock className="h-3 w-3" />
        }
    }

    const getEngagementColor = (engagement: number) => {
        if (engagement >= 80) return "text-green-600"
        if (engagement >= 60) return "text-yellow-600"
        return "text-red-600"
    }

    const filteredStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.email.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === "all" || student.status === statusFilter

        return matchesSearch && matchesStatus
    })

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading Students...</p>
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
                                        <h1 className="text-xl font-bold text-foreground">Student Management</h1>
                                        <p className="text-xs text-muted-foreground">Track and support your students</p>
                                    </div>
                                </div>
                            </div>
                            <Badge variant="outline" className="text-blue-600 border-blue-200">
                                <Users className="mr-1 h-3 w-3" />
                                Educator
                            </Badge>
                        </div>
                    </header>

                    <div className="p-6">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.totalStudents}</div>
                                    <p className="text-xs text-muted-foreground">Enrolled in your courses</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Active Students</CardTitle>
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-green-600">{stats.activeStudents}</div>
                                    <p className="text-xs text-muted-foreground">Regularly engaged</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">At Risk Students</CardTitle>
                                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-yellow-600">{stats.atRiskStudents}</div>
                                    <p className="text-xs text-muted-foreground">Need attention</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
                                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.averageProgress}%</div>
                                    <p className="text-xs text-muted-foreground">Across all courses</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Students List */}
                            <div className="lg:col-span-2">
                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <CardTitle>Students</CardTitle>
                                                <CardDescription>Manage and track student progress</CardDescription>
                                            </div>
                                        </div>

                                        {/* Filters */}
                                        <div className="flex flex-col md:flex-row gap-4 mt-4">
                                            <div className="relative flex-1">
                                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    placeholder="Search students by name or email..."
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
                                                    <SelectItem value="active">Active</SelectItem>
                                                    <SelectItem value="at_risk">At Risk</SelectItem>
                                                    <SelectItem value="inactive">Inactive</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="rounded-md border">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Student</TableHead>
                                                        <TableHead>Status</TableHead>
                                                        <TableHead>Progress</TableHead>
                                                        <TableHead>Engagement</TableHead>
                                                        <TableHead>Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {filteredStudents.map((student) => (
                                                        <TableRow key={student.id}>
                                                            <TableCell>
                                                                <div className="flex items-center gap-3">
                                                                    <Avatar className="h-8 w-8">
                                                                        <AvatarImage src="/placeholder.svg" />
                                                                        <AvatarFallback>
                                                                            {student.name.split(' ').map(n => n[0]).join('')}
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                    <div>
                                                                        <div className="font-medium">{student.name}</div>
                                                                        <div className="text-sm text-muted-foreground">{student.email}</div>
                                                                        <div className="text-xs text-muted-foreground">
                                                                            {student.coursesEnrolled} courses • Last active {student.lastActive}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Badge className={getStatusColor(student.status)}>
                                                                    {getStatusIcon(student.status)}
                                                                    <span className="ml-1 capitalize">{student.status.replace('_', ' ')}</span>
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="space-y-1">
                                                                    <div className="flex items-center justify-between text-sm">
                                                                        <span>{student.progress}%</span>
                                                                        <span>{student.coursesCompleted}/{student.coursesEnrolled}</span>
                                                                    </div>
                                                                    <Progress value={student.progress} className="h-2" />
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className={`text-sm font-medium ${getEngagementColor(student.engagement)}`}>
                                                                    {student.engagement}%
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-2">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => setSelectedStudent(student)}
                                                                    >
                                                                        <BarChart3 className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button variant="ghost" size="sm">
                                                                        <MessageSquare className="h-4 w-4" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        {filteredStudents.length === 0 && (
                                            <div className="text-center py-8">
                                                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                                <h3 className="text-lg font-semibold mb-2">No students found</h3>
                                                <p className="text-muted-foreground">
                                                    {students.length === 0
                                                        ? "No students are enrolled in your courses yet."
                                                        : "No students match your current filters."
                                                    }
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Student Details Panel */}
                            <div className="lg:col-span-1">
                                {selectedStudent ? (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Student Details</CardTitle>
                                            <CardDescription>Detailed view for {selectedStudent.name}</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-6">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-12 w-12">
                                                    <AvatarImage src="/placeholder.svg" />
                                                    <AvatarFallback>
                                                        {selectedStudent.name.split(' ').map(n => n[0]).join('')}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <h3 className="font-semibold">{selectedStudent.name}</h3>
                                                    <p className="text-sm text-muted-foreground">{selectedStudent.email}</p>
                                                    <Badge className={getStatusColor(selectedStudent.status)}>
                                                        {getStatusIcon(selectedStudent.status)}
                                                        <span className="ml-1 capitalize">{selectedStudent.status.replace('_', ' ')}</span>
                                                    </Badge>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <div>
                                                    <div className="flex items-center justify-between text-sm mb-2">
                                                        <span>Overall Progress</span>
                                                        <span>{selectedStudent.progress}%</span>
                                                    </div>
                                                    <Progress value={selectedStudent.progress} className="h-2" />
                                                </div>

                                                <div>
                                                    <div className="flex items-center justify-between text-sm mb-2">
                                                        <span>Engagement Level</span>
                                                        <span className={getEngagementColor(selectedStudent.engagement)}>
                                                            {selectedStudent.engagement}%
                                                        </span>
                                                    </div>
                                                    <Progress value={selectedStudent.engagement} className="h-2" />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <div className="text-muted-foreground">Courses Enrolled</div>
                                                    <div className="font-semibold">{selectedStudent.coursesEnrolled}</div>
                                                </div>
                                                <div>
                                                    <div className="text-muted-foreground">Courses Completed</div>
                                                    <div className="font-semibold">{selectedStudent.coursesCompleted}</div>
                                                </div>
                                                <div>
                                                    <div className="text-muted-foreground">Enrolled Since</div>
                                                    <div className="font-semibold">{selectedStudent.enrolledAt}</div>
                                                </div>
                                                <div>
                                                    <div className="text-muted-foreground">Last Active</div>
                                                    <div className="font-semibold">{selectedStudent.lastActive}</div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="font-semibold text-sm">Course Progress</h4>
                                                {studentProgress.map((course) => (
                                                    <div key={course.courseId} className="space-y-1">
                                                        <div className="flex items-center justify-between text-sm">
                                                            <span className="truncate">{course.courseName}</span>
                                                            <span>{course.progress}%</span>
                                                        </div>
                                                        <Progress value={course.progress} className="h-1" />
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="flex gap-2">
                                                <Button size="sm" className="flex-1">
                                                    <MessageSquare className="mr-2 h-4 w-4" />
                                                    Message
                                                </Button>
                                                <Button variant="outline" size="sm" className="flex-1">
                                                    <BarChart3 className="mr-2 h-4 w-4" />
                                                    View Details
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card>
                                        <CardContent className="flex items-center justify-center h-64">
                                            <div className="text-center">
                                                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                                <h3 className="text-lg font-semibold mb-2">Select a Student</h3>
                                                <p className="text-muted-foreground">
                                                    Click on a student to view detailed information and progress.
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </RoleGuard>
    )
}
