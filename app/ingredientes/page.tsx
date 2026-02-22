"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, Edit2, Search } from "lucide-react"
import type { Topping } from "@/types"
import { getToppings, saveTopping, deleteTopping } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

const CATEGORY_COLORS: { [key: string]: string } = {
  topping: "bg-pink-100 text-pink-900 border-pink-300",
  fruta: "bg-yellow-100 text-yellow-900 border-yellow-300",
  salsa: "bg-red-100 text-red-900 border-red-300",
  fritura: "bg-amber-100 text-amber-900 border-amber-300",
  aderezo: "bg-blue-100 text-blue-900 border-blue-300",
  untable: "bg-purple-100 text-purple-900 border-purple-300",
  bebida: "bg-cyan-100 text-cyan-900 border-cyan-300",
}

const CATEGORIES = [
  "topping",
  "fruta",
  "salsa",
  "fritura",
  "aderezo",
  "untable",
  "bebida",
]

export default function IngredientesPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <IngredientesContent />
    </ProtectedRoute>
  )
}

function IngredientesContent() {
  const [toppings, setToppings] = useState<Topping[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("todos")
  const [openDialog, setOpenDialog] = useState(false)
  const [editingTopping, setEditingTopping] = useState<Topping | null>(null)
  const [formData, setFormData] = useState({ name: "", category: "", unit: "pzs", minStock: 10 })
  const { toast } = useToast()

  useEffect(() => {
    refreshData()
  }, [])

  const refreshData = () => {
    setToppings(getToppings())
  }

  const handleSaveTopping = () => {
    if (!formData.name || !formData.category) {
      toast({
        title: "Error",
        description: "Completa nombre y categoría",
        variant: "destructive",
      })
      return
    }

    if (editingTopping) {
      saveTopping({
        ...editingTopping,
        name: formData.name,
        category: formData.category as any,
        unit: formData.unit,
        minStock: formData.minStock,
      })
      toast({
        title: "Éxito",
        description: "Ingrediente actualizado",
      })
    } else {
      const newTopping: Topping = {
        id: Date.now().toString(),
        name: formData.name,
        category: formData.category as any,
        unit: formData.unit,
        stock: 0,
        trackStock: false,
        minStock: formData.minStock,
      }
      saveTopping(newTopping)
      toast({
        title: "Éxito",
        description: "Ingrediente creado",
      })
    }

    setFormData({ name: "", category: "", unit: "pzs", minStock: 10 })
    setEditingTopping(null)
    setOpenDialog(false)
    refreshData()
  }

  const handleEditTopping = (topping: Topping) => {
    setEditingTopping(topping)
    setFormData({
      name: topping.name,
      category: topping.category,
      unit: topping.unit,
      minStock: topping.minStock || 10,
    })
    setOpenDialog(true)
  }

  const handleDeleteTopping = (id: string) => {
    if (confirm("¿Eliminar este ingrediente?")) {
      deleteTopping(id)
      toast({
        title: "Eliminado",
        description: "Ingrediente eliminado",
      })
      refreshData()
    }
  }

  const filteredToppings = toppings.filter((topping) => {
    const matchesSearch = topping.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "todos" || topping.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Gestión de Ingredientes</h1>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <Button
                className="gap-2"
                onClick={() => {
                  setFormData({ name: "", category: "", unit: "pzs", minStock: 10 })
                  setEditingTopping(null)
                }}
              >
                <Plus className="h-4 w-4" />
                Nuevo Ingrediente
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTopping ? "Editar Ingrediente" : "Crear Ingrediente"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Nombre</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej: Jamón"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Categoría</Label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full border rounded-md p-2 text-sm mt-1"
                  >
                    <option value="">Selecciona una categoría</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Unidad</Label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full border rounded-md p-2 text-sm mt-1"
                  >
                    <option value="pzs">Piezas</option>
                    <option value="kg">Kilogramos</option>
                    <option value="l">Litros</option>
                    <option value="g">Gramos</option>
                    <option value="ml">Mililitros</option>
                  </select>
                </div>
                <div>
                  <Label>Stock Mínimo</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) || 10 })}
                    className="mt-1"
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setOpenDialog(false)
                      setEditingTopping(null)
                      setFormData({ name: "", category: "", unit: "pzs", minStock: 10 })
                    }}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button onClick={handleSaveTopping} className="flex-1">
                    Guardar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filtros */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar ingrediente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <Button
              variant={selectedCategory === "todos" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("todos")}
            >
              Todos
            </Button>
            {CATEGORIES.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={selectedCategory === category ? "" : CATEGORY_COLORS[category]}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Grid de Ingredientes */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredToppings.map((topping) => (
            <Card key={topping.id} className="border-2 flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{topping.name}</CardTitle>
                    <Badge className={`mt-2 border ${CATEGORY_COLORS[topping.category] || CATEGORY_COLORS.topping}`}>
                      {topping.category.charAt(0).toUpperCase() + topping.category.slice(1)}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Unidad:</span>
                    <span className="font-medium">{topping.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stock Mín:</span>
                    <span className="font-medium">{topping.minStock || 10}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stock Actual:</span>
                    <span className="font-medium text-lg">{topping.stock}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEditTopping(topping)}
                  >
                    <Edit2 className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteTopping(topping.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredToppings.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg">No se encontraron ingredientes</p>
          </div>
        )}
      </div>
    </div>
  )
}
