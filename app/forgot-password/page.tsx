"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Mail, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"

export default function ForgotPasswordPage() {
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [emailSent, setEmailSent] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!email.trim()) {
            toast.error("Please enter your email address")
            return
        }

        setIsLoading(true)

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.toLowerCase().trim() }),
            })

            const data = await res.json()

            if (res.ok) {
                setEmailSent(true)
                toast.success("Password reset instructions sent to your email")
            } else {
                toast.error(data.error || "Failed to send reset email")
            }
        } catch (error) {
            console.error("Forgot password error:", error)
            toast.error("An error occurred. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <Card>
                    <CardHeader className="space-y-1">
                        <div className="flex items-center justify-center mb-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm border">
                                <img
                                    src="/zimbabwe-coat-of-arms.jpg"
                                    alt="Zimbabwe Coat of Arms"
                                    className="h-10 w-10 object-contain"
                                />
                            </div>
                        </div>
                        <CardTitle className="text-2xl text-center">Forgot Password?</CardTitle>
                        <CardDescription className="text-center">
                            {emailSent
                                ? "Check your email for reset instructions"
                                : "Enter your email and we'll send you a link to reset your password"}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {emailSent ? (
                            <div className="space-y-4">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <div className="flex items-start gap-3">
                                        <Mail className="h-5 w-5 text-green-600 mt-0.5" />
                                        <div>
                                            <h3 className="font-medium text-green-900">Email Sent!</h3>
                                            <p className="text-sm text-green-700 mt-1">
                                                We've sent password reset instructions to <strong>{email}</strong>
                                            </p>
                                            <p className="text-sm text-green-600 mt-2">
                                                The link will expire in 1 hour.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-sm text-center text-muted-foreground">
                                    Didn't receive the email? Check your spam folder or{" "}
                                    <button
                                        onClick={() => {
                                            setEmailSent(false)
                                            setEmail("")
                                        }}
                                        className="text-primary hover:underline"
                                    >
                                        try again
                                    </button>
                                </div>

                                <div className="pt-4">
                                    <Link href="/login">
                                        <Button variant="outline" className="w-full">
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            Back to Login
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="your.email@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={isLoading}
                                        required
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Mail className="mr-2 h-4 w-4" />
                                            Send Reset Link
                                        </>
                                    )}
                                </Button>

                                <div className="text-center">
                                    <Link href="/login">
                                        <Button variant="ghost" className="text-sm">
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            Back to Login
                                        </Button>
                                    </Link>
                                </div>
                            </form>
                        )}
                    </CardContent>
                </Card>

                <div className="mt-4 text-center text-sm text-muted-foreground">
                    Don't have an account?{" "}
                    <Link href="/register" className="text-primary hover:underline">
                        Sign up
                    </Link>
                </div>
            </div>
        </div>
    )
}
