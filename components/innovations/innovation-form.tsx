"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Upload, Loader2, ImageIcon, Github, Globe } from "lucide-react"

interface InnovationFormProps {
  onSuccess?: () => void
  initialData?: any
}

export function InnovationForm({ onSuccess, initialData }: InnovationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    category: initialData?.category || "web-app",
    tags: initialData?.tags?.join(", ") || "",
    imageUrl: initialData?.imageUrl || "",
    githubUrl: initialData?.githubUrl || "",
    demoUrl: initialData?.demoUrl || "",
    priority: initialData?.priority || "medium",
    timeline: initialData?.timeline || "",
    requirements: initialData?.requirements || "",
    deliverables: initialData?.deliverables || "",
  })

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploadingImage(true)
    try {
      const form = new FormData()
      form.append("category", "innovations")
      form.append("file", file)

      const res = await fetch("/api/uploads/upload", {
        method: "POST",
        body: form,
      })

      if (!res.ok) {
        const errorData = await res.json()
        toast.error(errorData.error || "Image upload failed")
        return
      }

      const data = await res.json()
      setFormData((prev) => ({ ...prev, imageUrl: data.fileUrl }))
      toast.success("Image uploaded successfully")
    } catch (error) {
      console.error("Image upload error:", error)
      toast.error("Failed to upload image")
    } finally {
      setIsUploadingImage(false)
    }
  }

  const handleSubmit = async (status: "draft" | "submitted") => {
    // Validation
    if (!formData.title.trim() || formData.title.length < 3) {
      toast.error("Title must be at least 3 characters")
      return
    }

    if (!formData.description.trim() || formData.description.length < 10) {
      toast.error("Description must be at least 10 characters")
      return
    }

    setIsSubmitting(true)
    try {
      const method = initialData ? "PUT" : "POST"
      const payload: any = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        imageUrl: formData.imageUrl || undefined,
        githubUrl: formData.githubUrl || undefined,
        demoUrl: formData.demoUrl || undefined,
        priority: formData.priority,
        timeline: formData.timeline || undefined,
        requirements: formData.requirements || undefined,
        deliverables: formData.deliverables || undefined,
        status,
      }

      if (initialData) {
        payload.id = initialData.id
      }

      const res = await fetch("/api/innovations", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        const action = initialData ? "updated" : status === "draft" ? "saved as draft" : "submitted"
        toast.success(`Innovation ${action} successfully`)

        // Reset form if creating new
        if (!initialData) {
          setFormData({
            title: "",
            description: "",
            category: "web-app",
            tags: "",
            imageUrl: "",
            githubUrl: "",
            demoUrl: "",
            priority: "medium",
            timeline: "",
            requirements: "",
            deliverables: "",
          })
        }

        onSuccess?.()
      } else {
        const errorData = await res.json()
        toast.error(errorData.error || "Failed to save innovation")
      }
    } catch (error) {
      console.error("Error saving innovation:", error)
      toast.error("Failed to save innovation")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initialData ? "Edit Innovation" : "Submit Your Innovation"}</CardTitle>
        <CardDescription>
          Share your innovative project idea with mentors and get support
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Project Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Enter your innovation title"
              maxLength={200}
            />
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Describe your innovation, its purpose, and how it works"
              rows={6}
              maxLength={5000}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {formData.description.length}/5000 characters
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mobile-app">Mobile App</SelectItem>
                  <SelectItem value="web-app">Web Application</SelectItem>
                  <SelectItem value="iot">IoT (Internet of Things)</SelectItem>
                  <SelectItem value="ai">AI/Machine Learning</SelectItem>
                  <SelectItem value="blockchain">Blockchain</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, priority: value }))}
              >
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
              value={formData.tags}
              onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
              placeholder="e.g., fintech, mobile, healthcare"
            />
          </div>
        </div>

        {/* Media & Links */}
        <div className="space-y-4">
          <h3 className="font-medium">Media & Links</h3>

          <div>
            <Label htmlFor="imageUrl">Project Image</Label>
            <div className="space-y-2">
              <Input
                id="imageUrl"
                value={formData.imageUrl}
                onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
                placeholder="Image URL or upload a file"
              />
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="innovation-image-upload"
                  disabled={isUploadingImage}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById("innovation-image-upload")?.click()}
                  disabled={isUploadingImage}
                >
                  {isUploadingImage ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <ImageIcon className="h-4 w-4 mr-2" />
                  )}
                  Upload Image
                </Button>
              </div>
              {formData.imageUrl && (
                <div className="mt-2">
                  <img
                    src={formData.imageUrl}
                    alt="Project preview"
                    className="w-32 h-20 object-cover rounded border"
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="githubUrl">GitHub Repository URL</Label>
            <div className="relative">
              <Github className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="githubUrl"
                value={formData.githubUrl}
                onChange={(e) => setFormData((prev) => ({ ...prev, githubUrl: e.target.value }))}
                placeholder="https://github.com/username/repo"
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="demoUrl">Demo/Live URL</Label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="demoUrl"
                value={formData.demoUrl}
                onChange={(e) => setFormData((prev) => ({ ...prev, demoUrl: e.target.value }))}
                placeholder="https://your-demo.com"
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Project Details */}
        <div className="space-y-4">
          <h3 className="font-medium">Project Details</h3>

          <div>
            <Label htmlFor="timeline">Timeline</Label>
            <Input
              id="timeline"
              value={formData.timeline}
              onChange={(e) => setFormData((prev) => ({ ...prev, timeline: e.target.value }))}
              placeholder="e.g., 3 months, 6 months, 1 year"
            />
          </div>

          <div>
            <Label htmlFor="requirements">Requirements</Label>
            <Textarea
              id="requirements"
              value={formData.requirements}
              onChange={(e) => setFormData((prev) => ({ ...prev, requirements: e.target.value }))}
              placeholder="Technical requirements, resources needed, skills required, etc."
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="deliverables">Expected Deliverables</Label>
            <Textarea
              id="deliverables"
              value={formData.deliverables}
              onChange={(e) => setFormData((prev) => ({ ...prev, deliverables: e.target.value }))}
              placeholder="What will be delivered upon completion?"
              rows={4}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleSubmit("draft")}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : null}
            Save as Draft
          </Button>
          <Button
            type="button"
            onClick={() => handleSubmit("submitted")}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Upload className="h-4 w-4 mr-2" />
            )}
            Submit for Review
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
