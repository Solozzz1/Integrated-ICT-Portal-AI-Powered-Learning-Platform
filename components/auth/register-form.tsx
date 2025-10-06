"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, EyeOff, Network, ArrowLeft } from "lucide-react"

interface RegisterFormProps {
  onRegister: (userData: {
    email: string
    password: string
    name: string
    role: "educator" | "student"
    department?: string
    phone?: string
  }) => Promise<{ success: boolean; message: string }>
  onBackToLogin: () => void
}

export function RegisterForm({ onRegister, onBackToLogin }: RegisterFormProps) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    role: "" as "educator" | "student",
    department: "",
    phone: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState({ type: "", text: "" })
  const [errors, setErrors] = useState<{ name?: string; email?: string; role?: string; password?: string; confirmPassword?: string }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage({ type: "", text: "" })
    setErrors({})

    const validationErrors: typeof errors = {}

    // Name validation
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      validationErrors.name = "Name must be at least 2 characters"
    } else if (formData.name.length > 100) {
      validationErrors.name = "Name is too long (max 100 characters)"
    } else if (!/^[a-zA-Z\s'-]+$/.test(formData.name)) {
      validationErrors.name = "Name can only contain letters, spaces, hyphens, and apostrophes"
    }

    // Email validation
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(formData.email.trim())) {
      validationErrors.email = "Enter a valid email address"
    } else if (formData.email.length > 255) {
      validationErrors.email = "Email is too long"
    }

    // Role validation
    if (!formData.role) {
      validationErrors.role = "Please select a role"
    }

    // Password validation
    if (formData.password.length < 8) {
      validationErrors.password = "Password must be at least 8 characters"
    } else if (formData.password.length > 100) {
      validationErrors.password = "Password is too long"
    } else if (!/[A-Z]/.test(formData.password)) {
      validationErrors.password = "Password must contain at least one uppercase letter"
    } else if (!/[a-z]/.test(formData.password)) {
      validationErrors.password = "Password must contain at least one lowercase letter"
    } else if (!/[0-9]/.test(formData.password)) {
      validationErrors.password = "Password must contain at least one number"
    }

    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      validationErrors.confirmPassword = "Passwords do not match"
    }

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      setIsLoading(false)
      return
    }

    try {
      const result = await onRegister({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        role: formData.role,
        department: formData.department || undefined,
        phone: formData.phone || undefined,
      })

      if (result.success) {
        setMessage({ type: "success", text: result.message })
        setTimeout(() => onBackToLogin(), 2000)
      } else {
        setMessage({ type: "error", text: result.message })
      }
    } catch (err) {
      setMessage({ type: "error", text: "An error occurred during registration" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex flex-col items-center gap-3 mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-white shadow-sm border">
              <img
                src="/zimbabwe-coat-of-arms.jpg"
                alt="Zimbabwe Coat of Arms"
                className="h-12 w-12 object-contain"
              />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-foreground">Zimbabwe ICT Portal</h1>
              <p className="text-sm text-muted-foreground">Digital Learning & Innovation Hub</p>
            </div>
          </div>
          <CardTitle>Create Account</CardTitle>
          <CardDescription>Join the Zimbabwe ICT Portal community</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
              {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select
                value={formData.role}
                onValueChange={(value: "educator" | "student") => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="educator">Educator</SelectItem>
                </SelectContent>
              </Select>
              {errors.role && <p className="text-xs text-red-600">{errors.role}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department (Optional)</Label>
              <Input
                id="department"
                type="text"
                placeholder="e.g., Computer Science"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone (Optional)</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="e.g., +263 77 123 4567"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                />
                {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {message.text && (
              <Alert variant={message.type === "error" ? "destructive" : "default"}>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>

            <Button type="button" variant="ghost" className="w-full" onClick={onBackToLogin}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
