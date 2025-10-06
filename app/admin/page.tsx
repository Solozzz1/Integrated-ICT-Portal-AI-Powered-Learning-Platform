"use client"

import { useAuth } from "@/components/auth/auth-provider"
import Sidebar from "@/components/navigation/sidebar"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Users,
  Shield,
  Database,
  Settings,
  Activity,
  TrendingUp,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Search,
  Download,
  Upload,
  Eye,
  UserCheck,
  UserX,
  BookOpen,
  MessageSquare,
  Newspaper,
  Bot,
  Video,
  Zap,
  BarChart3,
  Wrench,
} from "lucide-react"
import Hero from "@/components/hero"

interface User {
  id: string
  name: string
  email: string
  role: "admin" | "educator" | "student"
  status: "active" | "inactive" | "suspended"
  lastLogin: string
  coursesEnrolled: number
  forumPosts: number
}

interface SystemStats {
  totalUsers: number
  activeUsers: number
  totalCourses: number
  totalPosts: number
  systemUptime: string
  storageUsed: number
}

const mockUsers: User[] = [
  {
    id: "1",
    name: "John Educator",
    email: "john.educator@ict.gov.zw",
    role: "educator",
    status: "active",
    lastLogin: "2024-01-15T10:30:00Z",
    coursesEnrolled: 0,
    forumPosts: 15,
  },
  {
    id: "2",
    name: "Jane Student",
    email: "jane.student@gmail.com",
    role: "student",
    status: "active",
    lastLogin: "2024-01-15T09:15:00Z",
    coursesEnrolled: 3,
    forumPosts: 8,
  },
  {
    id: "3",
    name: "Mike Admin",
    email: "mike.admin@ict.gov.zw",
    role: "admin",
    status: "active",
    lastLogin: "2024-01-15T11:00:00Z",
    coursesEnrolled: 0,
    forumPosts: 2,
  },
  {
    id: "4",
    name: "Sarah Learner",
    email: "sarah.learner@yahoo.com",
    role: "student",
    status: "inactive",
    lastLogin: "2024-01-10T14:20:00Z",
    coursesEnrolled: 1,
    forumPosts: 0,
  },
]

const mockStats: SystemStats = {
  totalUsers: 0,
  activeUsers: 0,
  totalCourses: 0,
  totalPosts: 0,
  systemUptime: "99.8%",
  storageUsed: 67.3,
}

export default function AdminDashboard() {
  const { user, isLoading: authLoading, logout } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isCreatingUser, setIsCreatingUser] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState<SystemStats>(mockStats)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  })
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "student" as "admin" | "educator" | "student"
  })
  const [newUserErrors, setNewUserErrors] = useState<{ name?: string; email?: string; password?: string }>({})
  const validateNewUser = () => {
    const errors: { name?: string; email?: string; password?: string } = {}
    if (!newUser.name.trim() || newUser.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters"
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(newUser.email.trim())) {
      errors.email = "Enter a valid email address"
    }
    if (!newUser.password || newUser.password.length < 6) {
      errors.password = "Password must be at least 6 characters"
    }
    setNewUserErrors(errors)
    return Object.keys(errors).length === 0
  }

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/")
    }
  }, [user, authLoading, router])

  // Load users and stats from API
  useEffect(() => {
    if (user?.role === "admin") {
      loadUsers()
      loadStats()
    }
  }, [user])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (user?.role === "admin") {
        loadUsers()
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm, roleFilter, statusFilter, pagination.page, pagination.limit])

  const loadUsers = async () => {
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.set("search", searchTerm)
      if (roleFilter !== "all") params.set("role", roleFilter)
      if (statusFilter !== "all") params.set("status", statusFilter)
      params.set("page", pagination.page.toString())
      params.set("limit", pagination.limit.toString())

      const response = await fetch(`/api/users?${params}`)
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users)
        setPagination(prev => ({
          ...prev,
          total: data.total,
          totalPages: data.totalPages
        }))
      }
    } catch (error) {
      console.error("Error loading users:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const response = await fetch("/api/analytics")
      if (response.ok) {
        const data = await response.json()
        setStats({
          totalUsers: data.totalUsers || 0,
          activeUsers: data.activeUsers || 0,
          totalCourses: data.totalResources || 0,
          totalPosts: data.totalPosts || 0,
          systemUptime: "99.8%",
          storageUsed: 67.3,
        })
      }
    } catch (error) {
      console.error("Error loading stats:", error)
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading Admin Dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
          <Button onClick={() => router.push("/")} className="mt-4">
            Return to Dashboard
          </Button>
        </div>
      </div>
    )
  }


  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800"
      case "educator":
        return "bg-blue-100 text-blue-800"
      case "student":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "inactive":
        return "bg-yellow-100 text-yellow-800"
      case "suspended":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const toggleSelectUser = (id: string, checked: boolean) => {
    setSelectedUserIds(prev => checked ? Array.from(new Set([...prev, id])) : prev.filter(x => x !== id))
  }

  const toggleSelectAll = (checked: boolean) => {
    if (checked) setSelectedUserIds(users.map(u => u.id))
    else setSelectedUserIds([])
  }

  const updateUserRole = async (userId: string, role: "admin" | "educator" | "student") => {
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, role: role.toUpperCase() })
      })
      if (res.ok) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u))
        toast.success("Role updated")
      } else {
        const e = await res.json(); toast.error(e.error || "Failed to update role")
      }
    } catch { toast.error("Failed to update role") }
  }

  const updateUserStatus = async (userId: string, status: "active" | "inactive" | "suspended") => {
    try {
      const isActive = status !== "suspended" && status === "active"
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, isActive })
      })
      if (res.ok) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, status } : u))
        toast.success("Status updated")
      } else {
        const e = await res.json(); toast.error(e.error || "Failed to update status")
      }
    } catch { toast.error("Failed to update status") }
  }

  const handleBulkAction = async (action: "activate" | "suspend") => {
    if (selectedUserIds.length === 0) return
    try {
      await Promise.all(selectedUserIds.map(id => fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: action === "activate" })
      })))
      setUsers(prev => prev.map(u => selectedUserIds.includes(u.id) ? { ...u, status: action === "activate" ? "active" : "inactive" } : u))
      setSelectedUserIds([])
      toast.success(`Bulk ${action} complete`)
    } catch { toast.error("Bulk action failed") }
  }

  const exportCsv = () => {
    const rows = [["Name", "Email", "Role", "Status", "Last Login"] as const, ...users.map(u => [u.name, u.email, u.role, u.status, u.lastLogin ? new Date(u.lastLogin).toISOString() : ""])]
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a"); a.href = url; a.download = "users.csv"; a.click(); URL.revokeObjectURL(url)
  }

  const handleUserAction = async (userId: string, action: "activate" | "suspend" | "delete") => {
    try {
      if (action === "delete") {
        const response = await fetch("/api/users", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: userId })
        })

        if (response.ok) {
          setUsers(prev => prev.filter(user => user.id !== userId))
          toast.success("User deleted successfully")
        } else {
          const error = await response.json()
          toast.error(error.error || "Failed to delete user")
        }
      } else {
        const isActive = action === "activate"
        const response = await fetch("/api/users", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: userId, isActive })
        })

        if (response.ok) {
          setUsers(prev =>
            prev.map(user =>
              user.id === userId ? { ...user, status: isActive ? "active" : "inactive" } : user
            )
          )
          toast.success(`User ${action}d successfully`)
        } else {
          const error = await response.json()
          toast.error(error.error || `Failed to ${action} user`)
        }
      }
    } catch (error) {
      toast.error(`Failed to ${action} user`)
    }
  }

  const handleCreateUser = async () => {
    if (!validateNewUser()) return

    if (isCreatingUser) return
    setIsCreatingUser(true)

    try {
      // API expects role enum: "ADMIN" | "EDUCATOR" | "STUDENT"
      const payload = {
        name: newUser.name.trim(),
        email: newUser.email.trim(),
        password: newUser.password,
        role: newUser.role.toUpperCase() as "ADMIN" | "EDUCATOR" | "STUDENT",
        isActive: true
      }

      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        const { user: createdUser } = await response.json()
        setUsers(prev => [{
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role.toLowerCase(),
          status: createdUser.isActive ? "active" : "inactive",
          lastLogin: createdUser.lastLogin || new Date().toISOString(),
          coursesEnrolled: 0,
          forumPosts: 0
        }, ...prev])
        setNewUser({ name: "", email: "", password: "", role: "student" })
        setIsCreateDialogOpen(false)
        toast.success("User created successfully")
      } else {
        const error = await response.json()
        if (error?.error?.fieldErrors) {
          const fieldErrors = error.error.fieldErrors as Record<string, string[]>
          setNewUserErrors({
            name: fieldErrors.name?.[0],
            email: fieldErrors.email?.[0],
            password: fieldErrors.password?.[0]
          })
          toast.error("Validation failed")
        } else if (typeof error?.error === 'string') {
          // specific backend message (e.g., user exists)
          toast.error(error.error)
        } else {
          toast.error("Failed to create user")
        }
      }
    } catch (error) {
      toast.error("Failed to create user")
    } finally {
      setIsCreatingUser(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar Navigation */}
      <Sidebar
        user={user}
        unreadNotifications={0}
        isCollapsed={false}
        onToggle={() => { }}
        onLogout={logout}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Hero
          title={<>System Administration</>}
          subtitle="Manage users, content, and system settings with comprehensive control."
          ctas={[
            { label: "User Management", href: "/admin/users", variant: "gradient" },
            { label: "Analytics Dashboard", href: "/admin/analytics", variant: "primaryOutline" },
            { label: "System Settings", href: "/admin/settings", variant: "primaryOutline" }
          ]}
        />

        <div className="max-w-7xl mx-auto">
          {/* System Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  Total registered users
                </p>
              </CardContent>
            </Card>

            <Card className="ui-shadow-elevated">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.totalUsers > 0 ? ((stats.activeUsers / stats.totalUsers) * 100).toFixed(1) : 0}% of total
                </p>
              </CardContent>
            </Card>

            <Card className="ui-shadow-elevated">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Learning Resources</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCourses}</div>
                <p className="text-xs text-muted-foreground">Courses & Materials</p>
              </CardContent>
            </Card>

            <Card className="ui-shadow-elevated">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Forum Posts</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalPosts}</div>
                <p className="text-xs text-muted-foreground">Active discussions</p>
              </CardContent>
            </Card>

            <Card className="ui-shadow-elevated">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.systemUptime}</div>
                <p className="text-xs text-muted-foreground">Last 30 days</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Admin Actions */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-primary/5"
                onClick={() => router.push("/admin/users")}
              >
                <Users className="h-6 w-6" />
                <span className="font-medium">User Management</span>
                <span className="text-xs text-muted-foreground">Manage accounts & roles</span>
              </Button>

              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-primary/5"
                onClick={() => router.push("/admin/resources")}
              >
                <BookOpen className="h-6 w-6" />
                <span className="font-medium">Content Management</span>
                <span className="text-xs text-muted-foreground">Manage learning resources</span>
              </Button>

              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-primary/5"
                onClick={() => router.push("/admin/analytics")}
              >
                <BarChart3 className="h-6 w-6" />
                <span className="font-medium">Analytics</span>
                <span className="text-xs text-muted-foreground">View system insights</span>
              </Button>

              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-primary/5"
                onClick={() => router.push("/admin/settings")}
              >
                <Settings className="h-6 w-6" />
                <span className="font-medium">System Settings</span>
                <span className="text-xs text-muted-foreground">Configure system</span>
              </Button>
            </div>
          </div>

          {/* Main Admin Tabs */}
          <Tabs defaultValue="users" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="users">User Management</TabsTrigger>
              <TabsTrigger value="content">Content Management</TabsTrigger>
              <TabsTrigger value="security">Security & Monitoring</TabsTrigger>
              <TabsTrigger value="settings">System Settings</TabsTrigger>
            </TabsList>

            {/* User Management Tab */}
            <TabsContent value="users" className="space-y-6">
              <Card className="ui-shadow-elevated">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>User Management</CardTitle>
                      <CardDescription>Manage user accounts, roles, and permissions</CardDescription>
                    </div>
                    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="mr-2 h-4 w-4" />
                          Add User
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New User</DialogTitle>
                          <DialogDescription>
                            Create a new user account with appropriate role and permissions.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                              id="name"
                              placeholder="Enter full name"
                              value={newUser.name}
                              onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                            />
                            {newUserErrors.name && (
                              <p className="mt-1 text-xs text-red-600">{newUserErrors.name}</p>
                            )}
                          </div>
                          <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                              id="email"
                              type="email"
                              placeholder="Enter email address"
                              value={newUser.email}
                              onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                            />
                            {newUserErrors.email && (
                              <p className="mt-1 text-xs text-red-600">{newUserErrors.email}</p>
                            )}
                          </div>
                          <div>
                            <Label htmlFor="password">Password</Label>
                            <Input
                              id="password"
                              type="password"
                              placeholder="Enter password"
                              value={newUser.password}
                              onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                            />
                            {newUserErrors.password && (
                              <p className="mt-1 text-xs text-red-600">{newUserErrors.password}</p>
                            )}
                          </div>
                          <div>
                            <Label htmlFor="role">Role</Label>
                            <Select
                              value={newUser.role}
                              onValueChange={(value: "admin" | "educator" | "student") =>
                                setNewUser(prev => ({ ...prev, role: value }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="student">Student</SelectItem>
                                <SelectItem value="educator">Educator</SelectItem>
                                <SelectItem value="admin">Administrator</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <Button
                            className="w-full"
                            onClick={handleCreateUser}
                            disabled={isCreatingUser || !newUser.name || !newUser.email || !newUser.password}
                          >
                            {isCreatingUser ? "Creating..." : "Create User"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Search and Filter Controls */}
                  <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search users by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Filter by role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="educator">Educator</SelectItem>
                        <SelectItem value="student">Student</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" onClick={() => handleBulkAction("activate")} disabled={selectedUserIds.length === 0}>
                        Activate Selected
                      </Button>
                      <Button variant="outline" onClick={() => handleBulkAction("suspend")} disabled={selectedUserIds.length === 0}>
                        Suspend Selected
                      </Button>
                      <Button variant="outline" onClick={exportCsv}>
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                    </div>
                  </div>

                  {/* Users Table */}
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>
                            <input
                              type="checkbox"
                              aria-label="Select all"
                              checked={selectedUserIds.length > 0 && selectedUserIds.length === users.length}
                              onChange={(e) => toggleSelectAll(e.currentTarget.checked)}
                            />
                          </TableHead>
                          <TableHead>User</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Last Login</TableHead>
                          <TableHead>Activity</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <input
                                type="checkbox"
                                aria-label={`Select ${user.name}`}
                                checked={selectedUserIds.includes(user.id)}
                                onChange={(e) => toggleSelectUser(user.id, e.currentTarget.checked)}
                              />
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{user.name}</div>
                                <div className="text-sm text-muted-foreground">{user.email}</div>
                              </div>
                            </TableCell>
                            <TableCell className="min-w-[160px]">
                              <Select value={user.role} onValueChange={(v: "admin" | "educator" | "student") => updateUserRole(user.id, v)}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="admin">Admin</SelectItem>
                                  <SelectItem value="educator">Educator</SelectItem>
                                  <SelectItem value="student">Student</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="min-w-[160px]">
                              <Select value={user.status} onValueChange={(v: "active" | "inactive" | "suspended") => updateUserStatus(user.id, v)}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="inactive">Inactive</SelectItem>
                                  <SelectItem value="suspended">Suspended</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="text-sm">
                              {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : "Never"}
                            </TableCell>
                            <TableCell className="text-sm">
                              <div>Resources: {(user as any).resourcesCount || 0}</div>
                              <div>Posts: {(user as any).forumPostsCount || 0}</div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm">
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Edit className="h-4 w-4" />
                                </Button>
                                {user.status === "active" ? (
                                  <Button variant="ghost" size="sm" onClick={() => handleUserAction(user.id, "suspend")}>
                                    <UserX className="h-4 w-4" />
                                  </Button>
                                ) : (
                                  <Button variant="ghost" size="sm" onClick={() => handleUserAction(user.id, "activate")}>
                                    <UserCheck className="h-4 w-4" />
                                  </Button>
                                )}
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete User</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to delete this user? This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleUserAction(user.id, "delete")}>
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                      <div className="text-sm text-muted-foreground">
                        Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} users
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                          disabled={pagination.page === 1}
                        >
                          Previous
                        </Button>
                        <span className="text-sm">
                          Page {pagination.page} of {pagination.totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                          disabled={pagination.page === pagination.totalPages}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Content Management Tab */}
            <TabsContent value="content" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Learning Resources
                    </CardTitle>
                    <CardDescription>Manage courses and educational materials</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Total Courses</span>
                        <Badge variant="outline">156</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Pending Review</span>
                        <Badge variant="outline">8</Badge>
                      </div>
                      <Button
                        className="w-full bg-transparent"
                        variant="outline"
                        onClick={() => router.push("/admin/resources")}
                      >
                        Manage Resources
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Newspaper className="h-5 w-5" />
                      News & Updates
                    </CardTitle>
                    <CardDescription>Manage news articles and announcements</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Published Articles</span>
                        <Badge variant="outline">23</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Draft Articles</span>
                        <Badge variant="outline">5</Badge>
                      </div>
                      <Button
                        className="w-full bg-transparent"
                        variant="outline"
                        onClick={() => router.push("/admin/news")}
                      >
                        Manage News
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Forum Management
                    </CardTitle>
                    <CardDescription>Moderate discussions and manage posts</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Active Discussions</span>
                        <Badge variant="outline">89</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Flagged Posts</span>
                        <Badge variant="outline">3</Badge>
                      </div>
                      <Button className="w-full bg-transparent" variant="outline">
                        Moderate Forum
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Innovation Lab Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Innovation Lab
                    </CardTitle>
                    <CardDescription>Manage innovation projects and submissions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Total Projects</span>
                        <Badge variant="outline">0</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Under Review</span>
                        <Badge variant="outline">0</Badge>
                      </div>
                      <Button
                        className="w-full bg-transparent"
                        variant="outline"
                        onClick={() => router.push("/admin/innovation")}
                      >
                        Manage Innovation Lab
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Zoom Management Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Video className="h-5 w-5" />
                      Zoom Meetings
                    </CardTitle>
                    <CardDescription>Schedule and manage virtual learning sessions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Scheduled Meetings</span>
                        <Badge variant="outline">12</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">This Week</span>
                        <Badge variant="outline">4</Badge>
                      </div>
                      <Button
                        className="w-full bg-transparent"
                        variant="outline"
                        onClick={() => router.push("/admin/zoom")}
                      >
                        Manage Meetings
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Security & Monitoring Tab */}
            <TabsContent value="security" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Security Overview
                    </CardTitle>
                    <CardDescription>System security status and alerts</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                          <span className="text-sm font-medium">System Security</span>
                        </div>
                        <Badge className="bg-green-100 text-green-800">Secure</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                          <span className="text-sm font-medium">Failed Login Attempts</span>
                        </div>
                        <Badge className="bg-yellow-100 text-yellow-800">12 today</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                          <span className="text-sm font-medium">Active Sessions</span>
                        </div>
                        <Badge className="bg-blue-100 text-blue-800">1,847</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      System Monitoring
                    </CardTitle>
                    <CardDescription>Performance metrics and system health</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">CPU Usage</span>
                          <span className="text-sm font-medium">23%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: "23%" }}></div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Memory Usage</span>
                          <span className="text-sm font-medium">67%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{ width: "67%" }}></div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Storage Usage</span>
                          <span className="text-sm font-medium">{stats.storageUsed}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-orange-600 h-2 rounded-full"
                            style={{ width: `${stats.storageUsed}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Additional Admin Management Tools */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      Database Management
                    </CardTitle>
                    <CardDescription>Database operations and maintenance</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm">Last Backup</span>
                      <span className="text-sm font-medium">2 hours ago</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm">Database Size</span>
                      <span className="text-sm font-medium">2.3 GB</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => router.push("/admin/files")}>
                        <Database className="mr-2 h-4 w-4" />
                        Backup Now
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Wrench className="mr-2 h-4 w-4" />
                        Optimize
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" />
                      System Alerts
                    </CardTitle>
                    <CardDescription>Recent system alerts and notifications</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">Scheduled maintenance: Sunday, 2:00 AM - 4:00 AM</p>
                    </div>
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">System update available: v2.1.3</p>
                    </div>
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800">All systems operational</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Performance Metrics
                    </CardTitle>
                    <CardDescription>System performance and usage statistics</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Response Time</span>
                        <span className="text-sm font-medium">120ms</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: "85%" }}></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Uptime</span>
                        <span className="text-sm font-medium">99.8%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: "99%" }}></div>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full" onClick={() => router.push("/admin/analytics")}>
                      <Activity className="mr-2 h-4 w-4" />
                      View Detailed Analytics
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* System Settings Tab */}
            <TabsContent value="settings" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      General Settings
                    </CardTitle>
                    <CardDescription>Configure system-wide settings and preferences</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="site-name">Site Name</Label>
                      <Input id="site-name" defaultValue="Zimbabwe ICT Portal" />
                    </div>
                    <div>
                      <Label htmlFor="site-description">Site Description</Label>
                      <Input id="site-description" defaultValue="Digital Learning & Innovation Hub" />
                    </div>
                    <div>
                      <Label htmlFor="admin-email">Admin Email</Label>
                      <Input id="admin-email" type="email" defaultValue="admin@ict.gov.zw" />
                    </div>
                    <Button>Save Settings</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bot className="h-5 w-5" />
                      AI Assistant Settings
                    </CardTitle>
                    <CardDescription>Configure AI assistant behavior and responses</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="ai-model">AI Model</Label>
                      <Select defaultValue="gpt-4">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gpt-4">GPT-4</SelectItem>
                          <SelectItem value="gpt-3.5">GPT-3.5 Turbo</SelectItem>
                          <SelectItem value="claude">Claude</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="response-length">Response Length</Label>
                      <Select defaultValue="medium">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="short">Short</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="long">Long</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button>Update AI Settings</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      Database Management
                    </CardTitle>
                    <CardDescription>Database maintenance and backup operations</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm">Last Backup</span>
                      <span className="text-sm font-medium">2 hours ago</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm">Database Size</span>
                      <span className="text-sm font-medium">2.3 GB</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1 bg-transparent">
                        <Download className="mr-2 h-4 w-4" />
                        Backup Now
                      </Button>
                      <Button variant="outline" className="flex-1 bg-transparent">
                        <Upload className="mr-2 h-4 w-4" />
                        Restore
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" />
                      System Maintenance
                    </CardTitle>
                    <CardDescription>System maintenance and update operations</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">Scheduled maintenance: Sunday, 2:00 AM - 4:00 AM</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1 bg-transparent">
                        Schedule Maintenance
                      </Button>
                      <Button variant="outline" className="flex-1 bg-transparent">
                        System Updates
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
