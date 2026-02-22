"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getProducts, getToppings, getOrders, getStats } from "@/lib/store"
import { getUsers, emergencyAdminReset, getAuditLogs } from "@/lib/auth"
import { Download, Upload, Database, AlertTriangle, Key } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useState, useEffect } from "react"

export default function SistemaPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <SistemaContent />
    </ProtectedRoute>
  )
}

function SistemaContent() {
  const { toast } = useToast()
  const [dataStats, setDataStats] = useState({
    users: 0,
    products: 0,
    ingredients: 0,
    orders: 0,
    auditLogs: 0,
  })

  useEffect(() => {
    loadDataStats()
  }, [])

  const loadDataStats = () => {
    setDataStats({
      users: getUsers().length,
      products: getProducts().length,
      ingredients: getToppings().length,
      orders: getOrders().length,
      auditLogs: getAuditLogs().length,
    })
  }

  const exportAllData = () => {
    const data = {
      users: getUsers().map((u) => ({ ...u, passwordHash: "[PROTECTED]" })), // Don't export passwords
      products: getProducts(),
      ingredients: getToppings(),
      orders: getOrders(),
      stats: getStats(),
      auditLogs: getAuditLogs(),
      exportDate: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `backup-${new Date().toISOString().split("T")[0]}.json`
    a.click()

    toast({
      title: "Backup creado",
      description: "Los datos han sido exportados correctamente",
    })
  }

  const importData = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string)

          if (confirm("⚠️ ADVERTENCIA: Esto sobrescribirá TODOS los datos actuales (excepto usuarios). ¿Continuar?")) {
            // Import everything except users (for security)
            if (data.products) localStorage.setItem("pos_products", JSON.stringify(data.products))
            if (data.ingredients) localStorage.setItem("pos_toppings", JSON.stringify(data.ingredients))
            if (data.orders) localStorage.setItem("pos_orders", JSON.stringify(data.orders))
            if (data.stats) localStorage.setItem("pos_stats", JSON.stringify(data.stats))

            toast({
              title: "Datos importados",
              description: "Los datos han sido restaurados correctamente",
            })

            loadDataStats()
            setTimeout(() => window.location.reload(), 1000)
          }
        } catch (error) {
          toast({
            title: "Error",
            description: "El archivo no es válido",
            variant: "destructive",
          })
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const viewLocalStorage = () => {
    const data = {
      users: getUsers().length + " usuarios",
      products: getProducts().length + " productos",
      ingredients: getToppings().length + " ingredientes",
      orders: getOrders().length + " pedidos",
      auditLogs: getAuditLogs().length + " logs",
    }

    alert(
      "📊 Datos en localStorage:\n\n" +
        Object.entries(data)
          .map(([key, value]) => `${key}: ${value}`)
          .join("\n") +
        "\n\n💡 Para ver los datos completos, abre las Herramientas de Desarrollador (F12) → Application → Local Storage",
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Gestión del Sistema</h1>
        <p className="text-muted-foreground">Administra y respalda los datos del sistema</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Data Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Resumen de Datos
            </CardTitle>
            <CardDescription>Estado actual de la base de datos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Usuarios:</span>
              <span className="font-semibold">{dataStats.users}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Productos:</span>
              <span className="font-semibold">{dataStats.products}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ingredientes:</span>
              <span className="font-semibold">{dataStats.ingredients}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pedidos:</span>
              <span className="font-semibold">{dataStats.orders}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Logs de auditoría:</span>
              <span className="font-semibold">{dataStats.auditLogs}</span>
            </div>
          </CardContent>
        </Card>

        {/* Backup & Restore */}
        <Card>
          <CardHeader>
            <CardTitle>Respaldo y Restauración</CardTitle>
            <CardDescription>Exporta o importa datos del sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={exportAllData} className="w-full bg-green-600 hover:bg-green-700">
              <Download className="h-4 w-4 mr-2" />
              Exportar Backup
            </Button>
            <Button onClick={importData} variant="outline" className="w-full bg-transparent">
              <Upload className="h-4 w-4 mr-2" />
              Importar Backup
            </Button>
            <Button onClick={viewLocalStorage} variant="outline" className="w-full bg-transparent">
              <Database className="h-4 w-4 mr-2" />
              Ver Datos Almacenados
            </Button>
          </CardContent>
        </Card>

        {/* Emergency Actions */}
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Acciones de Emergencia
            </CardTitle>
            <CardDescription>Usa estas opciones solo en caso de emergencia</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={() => {
              if (confirm("⚠️ ADVERTENCIA: Esto eliminará TODOS los usuarios y creará un nuevo admin.\n\nUsuario: admin\nContraseña: admin123\n\n¿Continuar?")) {
                emergencyAdminReset()
                toast({ title: "Reset completado", description: "Sistema reseteado. Recarga la página..." })
                setTimeout(() => window.location.reload(), 1500)
              }
            }} variant="destructive" className="w-full">
              <Key className="h-4 w-4 mr-2" />
              Resetear Admin (Emergencia)
            </Button>
            <p className="text-xs text-muted-foreground">
              ⚠️ Esto eliminará todos los usuarios y creará un nuevo admin con contraseña por defecto
            </p>
          </CardContent>
        </Card>

        {/* Security Info */}
        <Card>
          <CardHeader>
            <CardTitle>Información de Seguridad</CardTitle>
            <CardDescription>Datos almacenados localmente</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <strong>Ubicación:</strong> localStorage del navegador
            </p>
            <p>
              <strong>Persistencia:</strong> Los datos permanecen hasta que se limpie el caché
            </p>
            <p>
              <strong>Acceso:</strong> Solo desde este dispositivo y navegador
            </p>
            <p className="text-yellow-600">⚠️ Recomendación: Haz backups regulares para evitar pérdida de datos</p>
          </CardContent>
        </Card>
      </div>

      {/* Instructions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>¿Olvidaste tu contraseña?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Opción 1: Reseteo por Admin</h3>
            <p className="text-sm text-muted-foreground">
              Si eres admin, ve a Usuarios y usa el botón 🔑 para resetear tu contraseña o la de otros usuarios.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Opción 2: Reseteo de Emergencia</h3>
            <p className="text-sm text-muted-foreground">
              Si perdiste acceso al admin, usa el botón "Resetear Admin (Emergencia)" arriba. Esto creará un nuevo admin
              con usuario: admin y contraseña: admin123
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Opción 3: Acceso Manual (Avanzado)</h3>
            <ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
              <li>Abre las Herramientas de Desarrollador (F12)</li>
              <li>Ve a la pestaña "Application" o "Almacenamiento"</li>
              <li>Busca "Local Storage" → tu dominio</li>
              <li>Elimina la clave "pos_users"</li>
              <li>Recarga la página (se creará el admin por defecto)</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
