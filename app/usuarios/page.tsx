"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { getUsers, createUser, deleteUser, updateUser, resetUserPassword } from "@/lib/auth"
import type { User } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { UserPlus, Trash2, Edit, Shield, UserIcon, ChefHat } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function UsuariosPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <UsuariosContent />
    </ProtectedRoute>
  )
}

function UsuariosContent() {
  const [users, setUsers] = useState<User[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false)
  const [resetUserId, setResetUserId] = useState<string>("")
  const [newPassword, setNewPassword] = useState("")
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    setUsers(getUsers())
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (editingUser) {
        updateUser(editingUser.id, {
          username: formData.username,
          role: formData.role,
          ...(formData.password ? { passwordHash: formData.password } : {}),
        })
        toast({
          title: "Usuario actualizado",
          description: "El usuario ha sido actualizado correctamente",
        })
      } else {
        createUser(formData.username, formData.password, formData.role)
        toast({
          title: "Usuario creado",
          description: "El usuario ha sido creado correctamente",
        })
      }

      loadUsers()
      setIsDialogOpen(false)
      setEditingUser(null)
      setFormData({ username: "", password: "", role: "vendedor" })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error al guardar usuario",
        variant: "destructive",
      })
    }
  }

  const handleDelete = (userId: string) => {
    if (confirm("¿Estás seguro de eliminar este usuario?")) {
      try {
        deleteUser(userId)
        loadUsers()
        toast({
          title: "Usuario eliminado",
          description: "El usuario ha sido eliminado correctamente",
        })
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Error al eliminar usuario",
          variant: "destructive",
        })
      }
    }
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setFormData({
      username: user.username,
      password: "",
      role: user.role,
    })
    setIsDialogOpen(true)
  }

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault()

    if (!newPassword || newPassword.length < 6) {
      toast({
        title: "Error",
        description: "La contraseña debe tener al menos 6 caracteres",
        variant: "destructive",
      })
      return
    }

    try {
      resetUserPassword(resetUserId, newPassword)
      toast({
        title: "Contraseña reseteada",
        description: "La contraseña ha sido actualizada correctamente",
      })
      setIsResetDialogOpen(false)
      setResetUserId("")
      setNewPassword("")
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error al resetear contraseña",
        variant: "destructive",
      })
    }
  }

  const openResetDialog = (userId: string) => {
    setResetUserId(userId)
    setIsResetDialogOpen(true)
  }

  const getRoleIcon = (role: User["role"]) => {
    switch (role) {
      case "admin":
        return <Shield className="h-4 w-4" />
      case "vendedor":
        return <UserIcon className="h-4 w-4" />
      case "cocina":
        return <ChefHat className="h-4 w-4" />
    }
  }

  const getRoleBadge = (role: User["role"]) => {
    const variants = {
      admin: "bg-purple-500 text-white",
      vendedor: "bg-orange-500 text-white",
      cocina: "bg-green-500 text-white",
    }

    return (
      <Badge className={variants[role]}>
        {getRoleIcon(role)}
        <span className="ml-1 capitalize">{role}</span>
      </Badge>
    )
  }

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "vendedor" as User["role"],
  })

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
          <p className="text-muted-foreground">Administra los usuarios del sistema</p>
        </div>

        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open)
            if (!open) {
              setEditingUser(null)
              setFormData({ username: "", password: "", role: "vendedor" })
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600">
              <UserPlus className="h-4 w-4 mr-2" />
              Nuevo Usuario
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingUser ? "Editar Usuario" : "Nuevo Usuario"}</DialogTitle>
              <DialogDescription>
                {editingUser ? "Modifica los datos del usuario" : "Crea un nuevo usuario para el sistema"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Usuario</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña {editingUser && "(dejar en blanco para no cambiar)"}</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUser}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Rol</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value as User["role"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="vendedor">Vendedor</SelectItem>
                    <SelectItem value="cocina">Cocina</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600">
                {editingUser ? "Actualizar" : "Crear"} Usuario
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resetear Contraseña</DialogTitle>
            <DialogDescription>Ingresa la nueva contraseña para el usuario</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nueva Contraseña</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
                minLength={6}
              />
            </div>
            <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600">
              Resetear Contraseña
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {users.map((user) => (
          <Card key={user.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{user.username}</CardTitle>
                  <CardDescription className="text-sm">
                    Creado: {new Date(user.createdAt).toLocaleDateString()}
                  </CardDescription>
                </div>
                {getRoleBadge(user.role)}
              </div>
            </CardHeader>
            <CardContent>
              {user.lastLogin && (
                <p className="text-sm text-muted-foreground mb-4">
                  Último acceso: {new Date(user.lastLogin).toLocaleString()}
                </p>
              )}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(user)} className="flex-1">
                  <Edit className="h-4 w-4 mr-1" />
                  Editar
                </Button>
                <Button variant="outline" size="sm" onClick={() => openResetDialog(user.id)} className="flex-1">
                  🔑
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(user.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {users.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground">No hay usuarios registrados</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
