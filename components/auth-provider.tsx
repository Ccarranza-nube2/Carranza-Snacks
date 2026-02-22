"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import type { User } from "@/types"
import { getCurrentUser, logout } from "@/lib/auth-client"
import { useRouter, usePathname } from "next/navigation"

interface AuthContextType {
  user: User | null
  loading: boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  logout: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  // Re-check session on every pathname change (handles post-login navigation)
  useEffect(() => {
    const currentUser = getCurrentUser()
    setUser(currentUser)
    setLoading(false)
  }, [pathname])

  // Redirect only when loading is done, user is null, and not already on login
  useEffect(() => {
    if (loading) return
    if (!user && pathname !== "/login") {
      router.replace("/login")
    }
  }, [user, loading, pathname, router])

  const handleLogout = () => {
    logout()
    setUser(null)
    router.replace("/login")
  }

  return <AuthContext.Provider value={{ user, loading, logout: handleLogout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
