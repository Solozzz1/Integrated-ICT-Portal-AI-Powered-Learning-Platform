"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Eye, Edit, Trash2, ExternalLink, Github } from "lucide-react"
import Image from "next/image"
import { toast } from "sonner"

interface Innovation {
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
  timeline?: string
  author: {
    id: string
    name: string
    email: string
  }
  createdAt: string
  submittedAt?: string
}

interface InnovationsListProps {
  showActions?: boolean
  filterByAuthor?: string
  onEdit?: (innovation: Innovation) => void
  onRefresh?: () => void
}

export function InnovationsList({ showActions = false, filterByAuthor, onEdit, onRefresh }: InnovationsListProps) {
  const [innovations, setInnovations] = useState<Innovation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  useEffect(() => {
    loadInnovations()
  }, [filterByAuthor])

  const loadInnovations = async () => {
    try {
      const params = new URLSearchParams()
      if (filterByAuthor) params.set("authorId", filterByAuthor)

      const res = await fetch(`/api/innovations?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setInnovations(data.innovations || [])
      }
    } catch (error) {
      console.error("Error loading innovations:", error)
      toast.error("Failed to load innovations")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this innovation?")) return

    try {
      const res = await fetch("/api/innovations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })

      if (res.ok) {
        toast.success("Innovation deleted")
        setInnovations((prev) => prev.filter((i) => i.id !== id))
        onRefresh?.()
      } else {
        toast.error("Failed to delete innovation")
      }
    } catch (error) {
      console.error("Error deleting innovation:", error)
      toast.error("Failed to delete innovation")
    }
  }

  const filteredInnovations = innovations.filter((innovation) => {
    const matchesSearch =
      innovation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      innovation.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || innovation.category === categoryFilter
    const matchesStatus = statusFilter === "all" || innovation.status === statusFilter
    return matchesSearch && matchesCategory && matchesStatus
  })

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "mobile-app": "bg-blue-100 text-blue-800",
      "web-app": "bg-green-100 text-green-800",
      "iot": "bg-purple-100 text-purple-800",
      "ai": "bg-orange-100 text-orange-800",
      "blockchain": "bg-pink-100 text-pink-800",
      "other": "bg-gray-100 text-gray-800",
    }
    return colors[category] || colors["other"]
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      "draft": "bg-gray-100 text-gray-800",
      "submitted": "bg-yellow-100 text-yellow-800",
      "under-review": "bg-blue-100 text-blue-800",
      "approved": "bg-green-100 text-green-800",
      "rejected": "bg-red-100 text-red-800",
      "in-development": "bg-purple-100 text-purple-800",
      "completed": "bg-teal-100 text-teal-800",
    }
    return colors[status] || colors["draft"]
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Loading innovations...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search innovations..."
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
                <SelectItem value="mobile-app">Mobile App</SelectItem>
                <SelectItem value="web-app">Web App</SelectItem>
                <SelectItem value="iot">IoT</SelectItem>
                <SelectItem value="ai">AI/ML</SelectItem>
                <SelectItem value="blockchain">Blockchain</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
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
        </CardContent>
      </Card>

      {/* Innovations Grid */}
      {filteredInnovations.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <h3 className="text-lg font-medium mb-2">No innovations found</h3>
              <p className="text-muted-foreground">
                {searchTerm || categoryFilter !== "all" || statusFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Start by submitting your first innovation"}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInnovations.map((innovation) => (
            <Card key={innovation.id} className="flex flex-col">
              <div className="relative w-full h-48 overflow-hidden rounded-t-lg">
                <Image
                  src={innovation.imageUrl || (Math.abs((innovation.id || '').length) % 2 === 0 ? '/innovation01.jpg' : '/learningprogres01.jpg')}
                  alt={innovation.title}
                  fill
                  className="object-cover"
                />
              </div>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg line-clamp-2">{innovation.title}</CardTitle>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge className={getCategoryColor(innovation.category)}>
                    {innovation.category.replace("-", " ")}
                  </Badge>
                  <Badge className={getStatusColor(innovation.status)}>
                    {innovation.status.replace("-", " ")}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <CardDescription className="line-clamp-3 mb-4">
                  {innovation.description}
                </CardDescription>

                {innovation.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {innovation.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {innovation.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{innovation.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="mt-auto space-y-2">
                  {(innovation.githubUrl || innovation.demoUrl) && (
                    <div className="flex gap-2">
                      {innovation.githubUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(innovation.githubUrl, "_blank")}
                        >
                          <Github className="h-4 w-4 mr-1" />
                          Code
                        </Button>
                      )}
                      {innovation.demoUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(innovation.demoUrl, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Demo
                        </Button>
                      )}
                    </div>
                  )}

                  {showActions && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => onEdit?.(innovation)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(innovation.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground">
                    By {innovation.author.name} •{" "}
                    {new Date(innovation.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
