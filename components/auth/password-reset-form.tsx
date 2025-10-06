"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Network, ArrowLeft, Mail } from "lucide-react"

interface PasswordResetFormProps {
  onResetPassword: (email: string) => Promise<{ success: boolean; message: string }>
  onBackToLogin: () => void
}

export function PasswordResetForm({ onResetPassword, onBackToLogin }: PasswordResetFormProps) {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState({ type: "", text: "" })
  const [error, setError] = useState<string>("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage({ type: "", text: "" })
    setError("")

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(email.trim())) {
      setError("Enter a valid email")
      setIsLoading(false)
      return
    }

    try {
      const result = await onResetPassword(email)
      setMessage({
        type: result.success ? "success" : "error",
        text: result.message,
      })
    } catch (err) {
      setMessage({ type: "error", text: "An error occurred during password reset" })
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
          <CardTitle>Reset Password</CardTitle>
          <CardDescription>Enter your email to reset your password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
                {error && (<p className="mt-1 text-xs text-red-600">{error}</p>)}
              </div>
            </div>

            {message.text && (
              <Alert variant={message.type === "error" ? "destructive" : "default"}>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Sending Reset..." : "Send Reset Instructions"}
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
