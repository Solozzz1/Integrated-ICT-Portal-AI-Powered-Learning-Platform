"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { getSession as _getSession, signIn, signOut, useSession } from "next-auth/react"

interface User {
  id: string
  email: string
  name: string
  role: "admin" | "educator" | "student" | "guest"
  createdAt: string
  lastLogin?: string
  isActive: boolean
  department?: string
  phone?: string
  bio?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  register: (userData: RegisterData) => Promise<{ success: boolean; message: string }>
  resetPassword: (email: string) => Promise<{ success: boolean; message: string }>
  updateProfile: (userData: Partial<User>) => Promise<boolean>
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>
  isLoading: boolean
}

interface RegisterData {
  email: string
  password: string
  name: string
  role: "educator" | "student"
  department?: string
  phone?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Narrow an arbitrary value to the strict `User["role"]` union with a safe fallback
const normalizeRole = (value: unknown): User["role"] => {
  const r = String(value ?? "").toLowerCase()
  switch (r) {
    case "admin":
    case "administrator":
      return "admin"
    case "educator":
    case "teacher":
    case "instructor":
      return "educator"
    case "student":
    case "learner":
      return "student"
    case "guest":
    case "visitor":
      return "guest"
    default:
      return "student"
  }
}

const mockUsers: (User & { password: string })[] = [
  {
    id: "1",
    email: "admin@ict.gov.zw",
    name: "System Administrator",
    role: "admin",
    department: "ICT Administration",
    password: "admin123",
    phone: "+263 4 123 4567",
    bio: "System administrator managing the ICT Portal infrastructure.",
    createdAt: "2024-01-01T00:00:00Z",
    lastLogin: "2024-12-22T10:30:00Z",
    isActive: true,
  },
  {
    id: "2",
    email: "educator@ict.gov.zw",
    name: "John Educator",
    role: "educator",
    department: "Digital Learning",
    password: "educator123",
    phone: "+263 4 234 5678",
    bio: "Digital learning specialist focused on ICT education.",
    createdAt: "2024-01-15T00:00:00Z",
    lastLogin: "2024-12-21T14:20:00Z",
    isActive: true,
  },
  {
    id: "3",
    email: "student@ict.gov.zw",
    name: "Jane Student",
    role: "student",
    department: "Computer Science",
    password: "student123",
    phone: "+263 77 123 4567",
    bio: "Computer science student passionate about technology.",
    createdAt: "2024-02-01T00:00:00Z",
    lastLogin: "2024-12-22T09:15:00Z",
    isActive: true,
  },
]

const getUsersFromStorage = (): (User & { password: string })[] => {
  const stored = localStorage.getItem("ict-portal-users")
  return stored ? JSON.parse(stored) : mockUsers
}

const saveUsersToStorage = (users: (User & { password: string })[]) => {
  localStorage.setItem("ict-portal-users", JSON.stringify(users))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const sessionHook = typeof useSession === "function" ? useSession() : (null as any)

  // Sync initial state from session hook immediately for better test determinism
  useEffect(() => {
    const s: any = sessionHook?.data
    if (s?.user && !user) {
      const u: any = s.user
      const mapped: User = {
        id: (u.id as string) || "",
        email: (u.email as string) || "",
        name: (u.name as string) || "",
        role: normalizeRole((u as any).role),
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        isActive: true,
      }
      setUser(mapped)
      setIsLoading(false)
    }
  }, [sessionHook?.data])

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Seed local fallback store if empty (non-destructive)
        const existingUsers = typeof window !== "undefined" ? localStorage.getItem("ict-portal-users") : null
        if (typeof window !== "undefined" && !existingUsers) {
          saveUsersToStorage(mockUsers)
        }

        // Prefer NextAuth session: use hook data if available, else call getSession
        const getSession = typeof _getSession === "function" ? _getSession : (async () => null as any)
        const session = sessionHook?.data ?? (await getSession())
        if (session?.user) {
          let mapped: User | null = null
          try {
            const res = await fetch("/api/me")
            if (res.ok) {
              const data = await res.json()
              mapped = {
                id: data.id,
                email: data.email,
                name: data.name || "",
                role: normalizeRole(data.role),
                createdAt: data.createdAt,
                lastLogin: data.lastLogin || new Date().toISOString(),
                isActive: data.isActive,
              }
            }
          } catch {
            // ignore
          }
          if (!mapped) {
            // Fallback to session user mapping if /api/me is unavailable in test/env
            const u: any = session.user
            mapped = {
              id: (u.id as string) || "",
              email: (u.email as string) || "",
              name: (u.name as string) || "",
              role: normalizeRole((u as any).role),
              createdAt: new Date().toISOString(),
              lastLogin: new Date().toISOString(),
              isActive: true,
            }
          }
          setUser(mapped)
          document.cookie = `auth-token=${mapped.id}; path=/; max-age=86400`
          document.cookie = `user-role=${mapped.role}; path=/; max-age=86400`
          setIsLoading(false)
          return
        }

        // Legacy localStorage fallback
        const storedUser = typeof window !== "undefined" ? localStorage.getItem("ict-portal-user") : null
        if (storedUser) {
          const userData = JSON.parse(storedUser)
          setUser(userData)
          document.cookie = `auth-token=${userData.id}; path=/; max-age=86400`
          document.cookie = `user-role=${userData.role}; path=/; max-age=86400`
        }
      } finally {
        setIsLoading(false)
      }
    }

    if (typeof window !== "undefined") {
      void initializeAuth()
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    // 1) Try NextAuth Credentials first
    try {
      const res = await signIn("credentials", { email, password, redirect: false })
      if (res?.ok) {
        const me = await fetch("/api/me")
        if (me.ok) {
          const data = await me.json()
          const mapped: User = {
            id: data.id,
            email: data.email,
            name: data.name || "",
            role: normalizeRole(data.role),
            createdAt: data.createdAt,
            lastLogin: data.lastLogin || new Date().toISOString(),
            isActive: data.isActive,
          }
          setUser(mapped)
          localStorage.setItem("ict-portal-user", JSON.stringify(mapped))
          document.cookie = `auth-token=${mapped.id}; path=/; max-age=86400`
          document.cookie = `user-role=${mapped.role}; path=/; max-age=86400`
          return true
        }
      }
    } catch {
      // ignore and fallback
    }

    // 2) Fallback to legacy localStorage auth
    const users = getUsersFromStorage()
    const foundUser = users.find((u) => u.email === email && u.isActive)

    if (foundUser && foundUser.password === password) {
      foundUser.lastLogin = new Date().toISOString()
      saveUsersToStorage(users)

      const { password: _, ...userWithoutPassword } = foundUser
      setUser(userWithoutPassword)
      localStorage.setItem("ict-portal-user", JSON.stringify(userWithoutPassword))

      document.cookie = `auth-token=${userWithoutPassword.id}; path=/; max-age=86400`
      document.cookie = `user-role=${userWithoutPassword.role}; path=/; max-age=86400`

      return true
    }

    return false
  }

  const register = async (userData: RegisterData): Promise<{ success: boolean; message: string }> => {
    // Try server registration first (NextAuth/Prisma path)
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      })
      if (res.ok) {
        const data = await res.json()
        return { success: true, message: data.message || "Account created successfully" }
      } else if (res.status === 409) {
        return { success: false, message: "Email already exists" }
      }
    } catch (e) {
      // fall through to local storage fallback
    }

    // Fallback to local storage registration
    const users = getUsersFromStorage()
    if (users.find((u) => u.email === userData.email)) {
      return { success: false, message: "Email already exists" }
    }
    const newUser: User & { password: string } = {
      id: Date.now().toString(),
      email: userData.email,
      name: userData.name,
      role: userData.role,
      department: userData.department,
      phone: userData.phone,
      password: userData.password,
      createdAt: new Date().toISOString(),
      isActive: true,
    }
    users.push(newUser)
    saveUsersToStorage(users)
    return { success: true, message: "Account created successfully (local)" }
  }

  const resetPassword = async (email: string): Promise<{ success: boolean; message: string }> => {
    const users = getUsersFromStorage()
    const userIndex = users.findIndex((u) => u.email === email)

    if (userIndex === -1) {
      return { success: false, message: "Email not found" }
    }

    const tempPassword = "temp" + Math.random().toString(36).substr(2, 6)
    users[userIndex].password = tempPassword
    saveUsersToStorage(users)

    return {
      success: true,
      message: `Temporary password: ${tempPassword}. Please change it after login.`,
    }
  }

  const updateProfile = async (userData: Partial<User>): Promise<boolean> => {
    if (!user) return false

    // Try server update first
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateProfile", name: userData.name, email: userData.email }),
      })
      if (res.ok) {
        const data = await res.json()
        const mapped: User = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.name || "",
          role: normalizeRole(data.user.role),
          createdAt: data.user.createdAt,
          lastLogin: data.user.lastLogin || user.lastLogin,
          isActive: data.user.isActive,
        }
        setUser(mapped)
        localStorage.setItem("ict-portal-user", JSON.stringify(mapped))
        return true
      }
    } catch {
      // fall back
    }

    // Fallback to local storage update
    const users = getUsersFromStorage()
    const userIndex = users.findIndex((u) => u.id === user.id)
    if (userIndex === -1) return false
    const updatedUser = { ...users[userIndex], ...userData }
    users[userIndex] = updatedUser
    saveUsersToStorage(users)
    const { password: _, ...userWithoutPassword } = updatedUser
    setUser(userWithoutPassword)
    localStorage.setItem("ict-portal-user", JSON.stringify(userWithoutPassword))
    return true
  }

  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    if (!user) return false

    // Server-first
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "changePassword", currentPassword, newPassword }),
      })
      if (res.ok) {
        return true
      }
    } catch {
      // fall back
    }

    // Fallback to local storage
    const users = getUsersFromStorage()
    const userIndex = users.findIndex((u) => u.id === user.id)
    if (userIndex === -1 || users[userIndex].password !== currentPassword) {
      return false
    }
    users[userIndex].password = newPassword
    saveUsersToStorage(users)
    return true
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("ict-portal-user")
    document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    document.cookie = "user-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    void signOut({ redirect: false }).catch(() => { })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        register,
        resetPassword,
        updateProfile,
        changePassword,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
