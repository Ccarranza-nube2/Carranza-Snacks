"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShoppingCart, Package, BarChart3, Archive, Users, LogOut, Settings, ChevronDown, Layers } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "./auth-provider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function Navbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  if (pathname === "/login" || !user) {
    return null
  }

  const navItems = [
    { href: "/ventas", label: "Pedidos", icon: ShoppingCart, roles: ["admin", "vendedor", "cocina"], dropdown: false },
    { href: "/productos", label: "Productos", icon: Package, roles: ["admin", "vendedor"], dropdown: false },
    { href: "/ingredientes", label: "Ingredientes", icon: Layers, roles: ["admin"], dropdown: false },
    { href: "/estadisticas", label: "Estadísticas", icon: BarChart3, roles: ["admin"], dropdown: false },
    { href: "/inventario", label: "Inventario", icon: Archive, roles: ["admin", "vendedor"], dropdown: false },
  ]

  const adminItems = [
    { href: "/usuarios", label: "Usuarios", icon: Users },
    { href: "/sistema", label: "Sistema", icon: Settings },
  ]

  const visibleItems = navItems.filter((item) => item.roles.includes(user.role))

  return (
    <nav className="sticky top-0 z-50 border-b bg-card shadow-sm">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-primary">Carranza'Snacks</span>
        </Link>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {visibleItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={cn("gap-2", isActive && "bg-primary text-primary-foreground hover:bg-primary/90")}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </div>

          <div className="flex items-center gap-2 border-l pl-4">
            <div className="text-sm">
              <p className="font-medium">{user.username}</p>
              <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
            </div>
            
            {user.role === "admin" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-1">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  {adminItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                      <Link key={item.href} href={item.href}>
                        <DropdownMenuItem className={cn(isActive && "bg-primary text-primary-foreground")}>
                          <Icon className="h-4 w-4 mr-2" />
                          <span>{item.label}</span>
                        </DropdownMenuItem>
                      </Link>
                    )
                  })}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-red-500">
                    <LogOut className="h-4 w-4 mr-2" />
                    <span>Cerrar Sesión</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            {user.role !== "admin" && (
              <Button variant="ghost" size="sm" onClick={logout} className="text-red-500 hover:text-red-600">
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
