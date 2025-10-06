"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { PasswordResetForm } from "@/components/auth/password-reset-form"
import Hero from "@/components/hero"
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
    return (
      <>
        <Hero
          title={
            <>
              Join the Zimbabwe ICT Portal
            </>
          }
          subtitle="Create your account and access curated courses, forums, and AI assistance."
          ctas={[{ label: "Back to Login", onClick: () => setAuthMode("login"), variant: "primaryOutline" }]}
        />
        <RegisterForm onRegister={register} onBackToLogin={() => setAuthMode("login")} />
      </>
    )
  }

  if (authMode === "reset") {
    return (
      <>
        <Hero
          title="Reset your password"
          subtitle="Enter your email to receive a secure reset link."
          ctas={[{ label: "Back to Login", onClick: () => setAuthMode("login"), variant: "primaryOutline" }]}
        />
        <PasswordResetForm onResetPassword={resetPassword} onBackToLogin={() => setAuthMode("login")} />
      </>
    )
  }

  return (
    <>
      <Hero
        title={
          <>
            Get Our Business This IT Solution
          </>
        }
        subtitle="Connect, collaborate, and learn on Zimbabwe's digital innovation platform."
        ctas={[
          { label: "Explore Resources", href: "/resources", variant: "gradient" },
          { label: "Learn More", href: "/news", variant: "primaryOutline" }
        ]}
      />
      <LoginForm
        onLogin={login}
        onShowRegister={() => setAuthMode("register")}
        onShowPasswordReset={() => setAuthMode("reset")}
      />
    </>
  )
}
