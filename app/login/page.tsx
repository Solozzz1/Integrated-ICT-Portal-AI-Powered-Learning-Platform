"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { PasswordResetForm } from "@/components/auth/password-reset-form"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

type AuthMode = "login" | "register" | "reset"

export default function LoginPage() {
  const { user, login, register, resetPassword } = useAuth()
  const router = useRouter()
  const [authMode, setAuthMode] = useState<AuthMode>("login")

  useEffect(() => {
    if (user) {
      router.push("/")
    }
  }, [user, router])

  if (user) {
    return null // Will redirect
  }

  if (authMode === "register") {
    return <RegisterForm onRegister={register} onBackToLogin={() => setAuthMode("login")} />
  }

  if (authMode === "reset") {
    return <PasswordResetForm onResetPassword={resetPassword} onBackToLogin={() => setAuthMode("login")} />
  }

  return (
    <LoginForm
      onLogin={login}
      onShowRegister={() => setAuthMode("register")}
      onShowPasswordReset={() => setAuthMode("reset")}
    />
  )
}
