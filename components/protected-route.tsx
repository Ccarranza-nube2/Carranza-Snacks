"use client"

import type React from "react"

import { useAuth } from "./auth-provider"
import type { User } from "@/types"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: User["role"]
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }

    if (!loading && user && requiredRole) {
      const roleHierarchy = { admin: 3, vendedor: 2, cocina: 1 }
      if (roleHierarchy[user.role] < roleHierarchy[requiredRole]) {
        router.push("/")
      }
    }
  }, [user, loading, requiredRole, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Cargando...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (requiredRole) {
    const roleHierarchy = { admin: 3, vendedor: 2, cocina: 1 }
    if (roleHierarchy[user.role] < roleHierarchy[requiredRole]) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-lg text-red-500">No tienes permisos para acceder a esta página</div>
        </div>
      )
    }
  }

  return <>{children}</>
}
