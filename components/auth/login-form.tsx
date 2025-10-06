"use client"

import type React from "react"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Network } from "lucide-react"

interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<boolean>
  onShowRegister: () => void
  onShowPasswordReset: () => void
}

export function LoginForm({ onLogin, onShowRegister, onShowPasswordReset }: LoginFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const searchParams = useSearchParams()

  const authError = searchParams?.get("error")
  // Prefer server-provided auth error if present
  const displayError = error || (authError ? decodeURIComponent(authError) : "")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setFieldErrors({})

    const errs: { email?: string; password?: string } = {}

    // Email validation
    if (!email || !email.trim()) {
      errs.email = "Email is required"
    } else {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRe.test(email.trim())) {
        errs.email = "Enter a valid email address"
      } else if (email.length > 255) {
        errs.email = "Email is too long"
      }
    }

    // Password validation
    if (!password || password.length === 0) {
      errs.password = "Password is required"
    } else if (password.length < 6) {
      errs.password = "Password must be at least 6 characters"
    } else if (password.length > 100) {
      errs.password = "Password is too long"
    }

    if (Object.keys(errs).length) {
      setFieldErrors(errs)
      setIsLoading(false)
      return
    }

    try {
      const success = await onLogin(email, password)
      if (!success) {
        setError("Invalid email or password")
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred during login")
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
          <CardTitle>Welcome Back</CardTitle>
          <CardDescription>Sign in to access the Zimbabwe ICT Portal</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {fieldErrors.email && (<p className="text-xs text-red-600">{fieldErrors.email}</p>)}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {fieldErrors.password && (<p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>)}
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
            {displayError && (
              <Alert variant="destructive">
                <AlertDescription>{displayError}</AlertDescription>
              </Alert>
            )}

            <Alert>
              <AlertDescription className="text-sm">
                <strong>Demo Credentials:</strong>
                <br />
                Admin: admin@ict.gov.zw / admin123
                <br />
                Educator: educator@ict.gov.zw / educator123
                <br />
                Student: student@ict.gov.zw / student123
              </AlertDescription>
            </Alert>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>

            <div className="text-center space-y-2">
              <Button type="button" variant="link" className="text-sm" onClick={onShowPasswordReset}>
                Forgot your password?
              </Button>
              <div className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Button type="button" variant="link" className="p-0 h-auto text-sm" onClick={onShowRegister}>
                  Sign up here
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
