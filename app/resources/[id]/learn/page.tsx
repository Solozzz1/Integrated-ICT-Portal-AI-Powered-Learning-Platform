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
    Play,
    CheckCircle,
    Lock,
    Video,
    FileText,
    Code,
    ArrowLeft,
    ArrowRight,
    Menu,
    X,
    Volume2,
    VolumeX,
    Maximize2,
    Settings
} from "lucide-react"

interface CourseModule {
    id: string
    title: string
    description: string
    duration: string
    type: "video" | "reading" | "quiz" | "assignment"
    content: string
    isCompleted: boolean
    isLocked: boolean
    order: number
}

interface Course {
    id: string
    title: string
    description: string
    modules: CourseModule[]
    currentModule: number
    progress: number
}

export default function CourseLearningPage({ params }: { params: { id: string } }) {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [course, setCourse] = useState<Course | null>(null)
    const [loading, setLoading] = useState(true)
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [videoMuted, setVideoMuted] = useState(false)
    const [videoFullscreen, setVideoFullscreen] = useState(false)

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

            // Mock course data
            const mockCourse: Course = {
                id: params.id,
                title: "Python Programming Fundamentals",
                description: "Master the basics of Python programming with hands-on exercises and real-world projects.",
                currentModule: 0,
                progress: 15,
                modules: [
                    {
                        id: "1",
                        title: "Introduction to Python",
                        description: "Learn the basics of Python syntax and environment setup",
                        duration: "45 minutes",
                        type: "video",
                        content: `
# Introduction to Python

Welcome to Python Programming Fundamentals! In this module, you'll learn:

## What is Python?
Python is a high-level, interpreted programming language known for its simplicity and readability. It's widely used in:
- Web development
- Data science and analytics
- Artificial intelligence
- Automation
- Game development

## Setting Up Your Environment
Before we start coding, let's set up your Python environment:

### 1. Install Python
Download Python from [python.org](https://python.org) and follow the installation instructions.

### 2. Verify Installation
Open your terminal/command prompt and type:
\`\`\`bash
python --version
\`\`\`

### 3. Choose a Code Editor
Popular options include:
- VS Code
- PyCharm
- Sublime Text
- Jupyter Notebook

## Your First Python Program
Let's write our first Python program:

\`\`\`python
print("Hello, World!")
print("Welcome to Python Programming!")
\`\`\`

## Key Concepts
- **Syntax**: Python uses indentation to define code blocks
- **Comments**: Use # for single-line comments
- **Variables**: Store data using variable names
- **Functions**: Reusable blocks of code

## Next Steps
In the next module, we'll explore variables and data types in detail.

Ready to continue? Click the "Mark as Complete" button below!
            `,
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
                        content: `
# Variables and Data Types

In this module, you'll learn about Python's fundamental data types and how to work with variables.

## Variables
Variables are containers for storing data values. In Python, you don't need to declare variables with a specific type.

\`\`\`python
# Variable assignment
name = "Alice"
age = 25
height = 5.6
is_student = True
\`\`\`

## Data Types
Python has several built-in data types:

### 1. Numbers
- **Integers**: Whole numbers (1, 2, 3, -5)
- **Floats**: Decimal numbers (3.14, 2.71, -1.5)
- **Complex**: Complex numbers (3+4j)

\`\`\`python
# Numbers
integer_num = 42
float_num = 3.14
complex_num = 3 + 4j

print(type(integer_num))  # <class 'int'>
print(type(float_num))    # <class 'float'>
\`\`\`

### 2. Strings
Text data enclosed in quotes:

\`\`\`python
# Strings
message = "Hello, World!"
name = 'Alice'
multiline = """This is a
multiline string"""

# String operations
print(len(message))       # Length of string
print(message.upper())    # Convert to uppercase
print(message.lower())    # Convert to lowercase
\`\`\`

### 3. Booleans
True or False values:

\`\`\`python
# Booleans
is_active = True
is_completed = False

# Boolean operations
result = is_active and is_completed  # False
result = is_active or is_completed   # True
result = not is_active              # False
\`\`\`

### 4. Collections
- **Lists**: Ordered, mutable collections [1, 2, 3]
- **Tuples**: Ordered, immutable collections (1, 2, 3)
- **Dictionaries**: Key-value pairs {"name": "Alice", "age": 25}
- **Sets**: Unordered, unique elements {1, 2, 3}

\`\`\`python
# Lists
fruits = ["apple", "banana", "orange"]
numbers = [1, 2, 3, 4, 5]

# Tuples
coordinates = (10, 20)
colors = ("red", "green", "blue")

# Dictionaries
person = {
    "name": "Alice",
    "age": 25,
    "city": "New York"
}

# Sets
unique_numbers = {1, 2, 3, 4, 5}
\`\`\`

## Type Conversion
Convert between different data types:

\`\`\`python
# Type conversion
num_str = "123"
num_int = int(num_str)      # Convert to integer
num_float = float(num_str)  # Convert to float
str_from_int = str(123)     # Convert to string
\`\`\`

## Practice Exercise
Try creating variables of different types and experiment with type conversion!

\`\`\`python
# Your turn! Create some variables
my_name = "Your Name"
my_age = 25
my_height = 5.8
my_hobbies = ["reading", "coding", "gaming"]

print(f"Name: {my_name}")
print(f"Age: {my_age}")
print(f"Height: {my_height}")
print(f"Hobbies: {my_hobbies}")
\`\`\`

Great job! You've learned about Python's basic data types. In the next module, we'll explore control structures.
            `,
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
                        content: "Control structures content...",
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
                        content: "Functions and modules content...",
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
                        content: "OOP content...",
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
                        content: "Final project content...",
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

    const handleModuleComplete = async (moduleId: string) => {
        if (!course) return

        // Update module completion status
        const updatedModules = course.modules.map(module =>
            module.id === moduleId ? { ...module, isCompleted: true } : module
        )

        // Unlock next module
        const moduleIndex = updatedModules.findIndex(m => m.id === moduleId)
        if (moduleIndex < updatedModules.length - 1) {
            updatedModules[moduleIndex + 1].isLocked = false
        }

        // Update progress
        const completedModules = updatedModules.filter(m => m.isCompleted).length
        const progress = (completedModules / updatedModules.length) * 100

        setCourse(prev => prev ? {
            ...prev,
            modules: updatedModules,
            progress
        } : null)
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

    const currentModule = course.modules[course.currentModule]

    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar */}
            <div className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 overflow-hidden border-r border-border bg-card`}>
                <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                        <Button variant="ghost" size="sm" onClick={() => router.push(`/resources/${course.id}`)}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Course
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="mb-6">
                        <h2 className="font-semibold text-lg mb-2">{course.title}</h2>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Progress</span>
                            <span className="text-sm font-medium">{Math.round(course.progress)}%</span>
                        </div>
                        <Progress value={course.progress} className="h-2" />
                    </div>

                    <div className="space-y-2">
                        {course.modules.map((module, index) => (
                            <div
                                key={module.id}
                                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${index === course.currentModule
                                        ? "bg-primary text-primary-foreground"
                                        : module.isCompleted
                                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                                            : module.isLocked
                                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                                : "bg-white hover:bg-gray-50 border border-border"
                                    }`}
                                onClick={() => {
                                    if (!module.isLocked) {
                                        setCourse(prev => prev ? { ...prev, currentModule: index } : null)
                                    }
                                }}
                            >
                                <div className="flex-shrink-0">
                                    {module.isCompleted ? (
                                        <CheckCircle className="h-5 w-5 text-green-500" />
                                    ) : module.isLocked ? (
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    ) : (
                                        <div className="h-5 w-5 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                                            {module.order}
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-sm truncate">{module.title}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="flex items-center gap-1 text-xs opacity-75">
                                            {getModuleIcon(module.type)}
                                            {module.type}
                                        </div>
                                        <div className="flex items-center gap-1 text-xs opacity-75">
                                            <Clock className="h-3 w-3" />
                                            {module.duration}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <header className="border-b border-border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                            >
                                <Menu className="h-4 w-4" />
                            </Button>
                            <div>
                                <h1 className="text-xl font-bold">{currentModule.title}</h1>
                                <p className="text-sm text-muted-foreground">
                                    Module {currentModule.order} of {course.modules.length} • {currentModule.duration}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {currentModule.type === "video" && (
                                <>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setVideoMuted(!videoMuted)}
                                    >
                                        {videoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setVideoFullscreen(!videoFullscreen)}
                                    >
                                        <Maximize2 className="h-4 w-4" />
                                    </Button>
                                </>
                            )}
                            <Button variant="outline" size="sm">
                                <Settings className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div className="flex-1 p-6">
                    <Card className="h-full">
                        <CardContent className="h-full p-6">
                            {currentModule.type === "video" ? (
                                <div className="space-y-4">
                                    {/* Video Player Placeholder */}
                                    <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
                                        <div className="text-center text-white">
                                            <Play className="h-16 w-16 mx-auto mb-4" />
                                            <p className="text-lg">Video Player</p>
                                            <p className="text-sm opacity-75">Video content would be displayed here</p>
                                        </div>
                                    </div>

                                    {/* Video Controls */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline">{currentModule.type}</Badge>
                                            <span className="text-sm text-muted-foreground">{currentModule.duration}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button size="sm" variant="outline">
                                                <ArrowLeft className="h-4 w-4 mr-1" />
                                                Previous
                                            </Button>
                                            <Button size="sm" variant="outline">
                                                Next
                                                <ArrowRight className="h-4 w-4 ml-1" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full overflow-y-auto">
                                    <div
                                        className="prose prose-sm max-w-none"
                                        dangerouslySetInnerHTML={{ __html: currentModule.content.replace(/\n/g, '<br>') }}
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Footer */}
                <footer className="border-t border-border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="outline"
                                disabled={course.currentModule === 0}
                                onClick={() => setCourse(prev => prev ? {
                                    ...prev,
                                    currentModule: Math.max(0, prev.currentModule - 1)
                                } : null)}
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Previous
                            </Button>
                            <Button
                                disabled={course.currentModule === course.modules.length - 1}
                                onClick={() => setCourse(prev => prev ? {
                                    ...prev,
                                    currentModule: Math.min(prev.modules.length - 1, prev.currentModule + 1)
                                } : null)}
                            >
                                Next
                                <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                        </div>

                        <div className="flex items-center gap-2">
                            {currentModule.isCompleted ? (
                                <Badge className="bg-green-100 text-green-800">
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Completed
                                </Badge>
                            ) : (
                                <Button
                                    onClick={() => handleModuleComplete(currentModule.id)}
                                    disabled={currentModule.isLocked}
                                >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Mark as Complete
                                </Button>
                            )}
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    )
}
