"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Upload, Download, Trash2, File, Folder, Search } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { toast } from "sonner"

interface FileItem {
    name: string
    category: string
    size: number
    modifiedAt: string
    url: string
}

export default function AdminFilesPage() {
    const { user } = useAuth()
    const [files, setFiles] = useState<FileItem[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalFiles, setTotalFiles] = useState(0)
    const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
    const [uploadForm, setUploadForm] = useState({
        category: "",
        description: "",
    })
    const [uploadErrors, setUploadErrors] = useState<{ category?: string; description?: string }>({})
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    const loadFiles = async () => {
        try {
            setLoading(true)
            const params = new URLSearchParams({
                category: categoryFilter,
                page: currentPage.toString(),
                limit: "20"
            })

            const res = await fetch(`/api/uploads/files?${params}`)
            if (res.ok) {
                const data = await res.json()
                setFiles(data.files || [])
                setTotalPages(data.totalPages || 1)
                setTotalFiles(data.total || 0)
            }
        } catch (error) {
            console.error("Error loading files:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadFiles()
    }, [categoryFilter, currentPage])

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return "0 Bytes"
        const k = 1024
        const sizes = ["Bytes", "KB", "MB", "GB"]
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
    }

    const getFileIcon = (fileName: string) => {
        const extension = fileName.split(".").pop()?.toLowerCase()
        if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension || "")) {
            return "🖼️"
        } else if (["pdf"].includes(extension || "")) {
            return "📄"
        } else if (["doc", "docx"].includes(extension || "")) {
            return "📝"
        } else if (["xls", "xlsx"].includes(extension || "")) {
            return "📊"
        } else if (["ppt", "pptx"].includes(extension || "")) {
            return "📊"
        } else if (["mp4", "webm", "avi"].includes(extension || "")) {
            return "🎥"
        } else {
            return "📁"
        }
    }

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            setSelectedFile(file)
        }
    }

    const handleUpload = async () => {
        setUploadErrors({})

        const errors: { category?: string; description?: string } = {}
        if (!uploadForm.category) {
            errors.category = "Please select a category"
        }
        if (!selectedFile) {
            toast.error("Please select a file to upload")
            return
        }
        if (Object.keys(errors).length > 0) {
            setUploadErrors(errors)
            return
        }

        try {
            const formData = new FormData()
            formData.append('file', selectedFile)
            formData.append('category', uploadForm.category)
            formData.append('description', uploadForm.description)

            const res = await fetch('/api/uploads/upload', {
                method: 'POST',
                body: formData
            })

            if (res.ok) {
                toast.success('File uploaded successfully')
                setUploadDialogOpen(false)
                setSelectedFile(null)
                setUploadForm({ category: "", description: "" })
                loadFiles()
            } else {
                toast.error('Failed to upload file')
            }
        } catch (error) {
            toast.error('Failed to upload file')
        }
    }

    const filteredFiles = files.filter(file =>
        file.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading files...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm border">
                            <img
                                src="/zimbabwe-coat-of-arms.jpg"
                                alt="Zimbabwe Coat of Arms"
                                className="h-10 w-10 object-contain"
                            />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold mb-2">File Management</h1>
                            <p className="text-muted-foreground">Manage uploaded files and resources</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalFiles}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Categories</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">5</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatFileSize(files.reduce((sum, file) => sum + file.size, 0))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Actions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button size="sm">
                                        <Upload className="h-4 w-4 mr-2" />
                                        Upload File
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Upload New File</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                            <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                            <p className="text-sm text-gray-600 mb-2">
                                                Drag and drop files here, or click to select
                                            </p>
                                            <input
                                                type="file"
                                                onChange={handleFileSelect}
                                                className="hidden"
                                                id="file-upload"
                                            />
                                            <label htmlFor="file-upload">
                                                <Button variant="outline" asChild>
                                                    <span>Choose Files</span>
                                                </Button>
                                            </label>
                                            {selectedFile && (
                                                <p className="text-sm text-green-600 mt-2">
                                                    Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium">Category</label>
                                            <Select value={uploadForm.category} onValueChange={(value) => setUploadForm({ ...uploadForm, category: value })}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="documents">Documents</SelectItem>
                                                    <SelectItem value="images">Images</SelectItem>
                                                    <SelectItem value="videos">Videos</SelectItem>
                                                    <SelectItem value="audio">Audio</SelectItem>
                                                    <SelectItem value="archives">Archives</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {uploadErrors.category && <p className="text-xs text-red-600 mt-1">{uploadErrors.category}</p>}
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium">Description (optional)</label>
                                            <Input
                                                value={uploadForm.description}
                                                onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                                                placeholder="Brief description of the file..."
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <Button onClick={handleUpload} className="flex-1">
                                                Upload File
                                            </Button>
                                            <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Files</CardTitle>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search files..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-8 w-64"
                                    />
                                </div>
                                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                    <SelectTrigger className="w-40">
                                        <SelectValue placeholder="Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        <SelectItem value="general">General</SelectItem>
                                        <SelectItem value="resources">Resources</SelectItem>
                                        <SelectItem value="news">News</SelectItem>
                                        <SelectItem value="forum">Forum</SelectItem>
                                        <SelectItem value="profile">Profile</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Size</TableHead>
                                    <TableHead>Modified</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredFiles.map((file) => (
                                    <TableRow key={`${file.category}-${file.name}`}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">{getFileIcon(file.name)}</span>
                                                <span className="font-medium">{file.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{file.category}</Badge>
                                        </TableCell>
                                        <TableCell>{formatFileSize(file.size)}</TableCell>
                                        <TableCell>
                                            {new Date(file.modifiedAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button size="sm" variant="outline" asChild>
                                                    <a href={file.url} target="_blank" rel="noreferrer">
                                                        <Download className="h-4 w-4" />
                                                    </a>
                                                </Button>
                                                <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {filteredFiles.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                                {searchTerm ? "No files match your search." : "No files found."}
                            </div>
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {filteredFiles.length} of {totalFiles} files
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </Button>
                                    <span className="text-sm">
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
