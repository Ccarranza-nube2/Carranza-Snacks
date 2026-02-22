"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Save, X } from "lucide-react"
import type { Product, Topping } from "@/types"
import { getProducts, saveProduct, deleteProduct, getToppings } from "@/lib/store"
import { addAuditLog } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"

export default function ProductosPage() {
  return (
    <ProtectedRoute requiredRole="vendedor">
      <ProductosContent />
    </ProtectedRoute>
  )
}

function ProductosContent() {
  const [products, setProducts] = useState<Product[]>([])
  const [toppings, setToppings] = useState<Topping[]>([])
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setProducts(getProducts())
    setToppings(getToppings())
  }, [])

  const handleSave = (product: Product) => {
    saveProduct(product)
    addAuditLog(
      isCreating ? "create_product" : "update_product",
      `Producto ${isCreating ? "creado" : "actualizado"}: ${product.name}`,
    )
    setProducts(getProducts())
    setEditingProduct(null)
    setIsCreating(false)
    toast({
      title: "Producto guardado",
      description: `${product.name} ha sido guardado exitosamente`,
    })
  }

  const handleDelete = (id: string) => {
    const product = products.find((p) => p.id === id)
    if (confirm("¿Estás seguro de eliminar este producto?")) {
      deleteProduct(id)
      addAuditLog("delete_product", `Producto eliminado: ${product?.name}`)
      setProducts(getProducts())
      toast({
        title: "Producto eliminado",
        description: "El producto ha sido eliminado",
      })
    }
  }

  const startCreate = () => {
    setEditingProduct({
      id: Date.now().toString(),
      name: "",
      price: 0,
      category: "",
      availableToppings: [],
      availableFrutas: [],
      availableSalsas: [],
      availableFrituras: [],
      availableAderezos: [],
      availableUntables: [],
      availableBebidas: [],
    })
    setIsCreating(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Gestión de Productos</h1>
          <Button onClick={startCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Producto
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{product.name}</CardTitle>
                    <Badge variant="secondary" className="mt-2">
                      {product.category}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => setEditingProduct(product)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</p>
                <div className="mt-4 space-y-2 text-sm">
                  <div>
                    <span className="font-semibold">Toppings: </span>
                    {product.availableToppings.length}
                  </div>
                  <div>
                    <span className="font-semibold">Frutas: </span>
                    {product.availableFrutas.length}
                  </div>
                  <div>
                    <span className="font-semibold">Salsas: </span>
                    {product.availableSalsas.length}
                  </div>
                  <div>
                    <span className="font-semibold">Frituras: </span>
                    {product.availableFrituras?.length || 0}
                  </div>
                  <div>
                    <span className="font-semibold">Aderezos: </span>
                    {product.availableAderezos?.length || 0}
                  </div>
                  <div>
                    <span className="font-semibold">Untables: </span>
                    {product.availableUntables?.length || 0}
                  </div>
                  <div>
                    <span className="font-semibold">Bebidas: </span>
                    {product.availableBebidas?.length || 0}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {editingProduct && (
        <ProductEditor
          product={editingProduct}
          toppings={toppings}
          onSave={handleSave}
          onCancel={() => {
            setEditingProduct(null)
            setIsCreating(false)
          }}
        />
      )}
    </div>
  )
}

function ProductEditor({
  product,
  toppings,
  onSave,
  onCancel,
}: {
  product: Product
  toppings: Topping[]
  onSave: (product: Product) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState(product)

  const toggleTopping = (
    id: string,
    category: "topping" | "fruta" | "salsa" | "fritura" | "aderezo" | "untable" | "bebida",
  ) => {
    const key =
      category === "topping"
        ? "availableToppings"
        : category === "fruta"
          ? "availableFrutas"
          : category === "salsa"
            ? "availableSalsas"
            : category === "fritura"
              ? "availableFrituras"
              : category === "aderezo"
                ? "availableAderezos"
                : category === "untable"
                  ? "availableUntables"
                  : "availableBebidas"

    setFormData((prev) => ({
      ...prev,
      [key]: prev[key]?.includes(id) ? prev[key].filter((t: string) => t !== id) : [...(prev[key] || []), id],
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  const toppingsByCategory = {
    topping: toppings.filter((t) => t.category === "topping"),
    fruta: toppings.filter((t) => t.category === "fruta"),
    salsa: toppings.filter((t) => t.category === "salsa"),
    fritura: toppings.filter((t) => t.category === "fritura"),
    aderezo: toppings.filter((t) => t.category === "aderezo"),
    untable: toppings.filter((t) => t.category === "untable"),
    bebida: toppings.filter((t) => t.category === "bebida"),
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{product.name ? `Editar ${product.name}` : "Nuevo Producto"}</CardTitle>
          <Button variant="ghost" size="icon" onClick={onCancel}>
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del Producto</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Precio</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price || 0}
                  onChange={(e) => setFormData({ ...formData, price: Number.parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              />
            </div>

            <div className="space-y-4">
              <div>
                <Label className="mb-3 block">Toppings Disponibles</Label>
                <div className="flex flex-wrap gap-2">
                  {toppingsByCategory.topping.map((topping) => (
                    <Button
                      key={topping.id}
                      type="button"
                      variant={formData.availableToppings?.includes(topping.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleTopping(topping.id, "topping")}
                    >
                      {topping.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Frutas Disponibles</Label>
                <div className="flex flex-wrap gap-2">
                  {toppingsByCategory.fruta.map((fruta) => (
                    <Button
                      key={fruta.id}
                      type="button"
                      variant={formData.availableFrutas?.includes(fruta.id) ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => toggleTopping(fruta.id, "fruta")}
                    >
                      {fruta.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Salsas Disponibles</Label>
                <div className="flex flex-wrap gap-2">
                  {toppingsByCategory.salsa.map((salsa) => (
                    <Button
                      key={salsa.id}
                      type="button"
                      variant={formData.availableSalsas?.includes(salsa.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleTopping(salsa.id, "salsa")}
                    >
                      {salsa.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Frituras Disponibles</Label>
                <div className="flex flex-wrap gap-2">
                  {toppingsByCategory.fritura.map((fritura) => (
                    <Button
                      key={fritura.id}
                      type="button"
                      variant={formData.availableFrituras?.includes(fritura.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleTopping(fritura.id, "fritura")}
                    >
                      {fritura.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Aderezos Disponibles</Label>
                <div className="flex flex-wrap gap-2">
                  {toppingsByCategory.aderezo.map((aderezo) => (
                    <Button
                      key={aderezo.id}
                      type="button"
                      variant={formData.availableAderezos?.includes(aderezo.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleTopping(aderezo.id, "aderezo")}
                    >
                      {aderezo.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Untables Disponibles</Label>
                <div className="flex flex-wrap gap-2">
                  {toppingsByCategory.untable.map((untable) => (
                    <Button
                      key={untable.id}
                      type="button"
                      variant={formData.availableUntables?.includes(untable.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleTopping(untable.id, "untable")}
                    >
                      {untable.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Bebidas Disponibles</Label>
                <div className="flex flex-wrap gap-2">
                  {toppingsByCategory.bebida.map((bebida) => (
                    <Button
                      key={bebida.id}
                      type="button"
                      variant={formData.availableBebidas?.includes(bebida.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleTopping(bebida.id, "bebida")}
                    >
                      {bebida.name}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" className="flex-1">
                <Save className="mr-2 h-4 w-4" />
                Guardar Producto
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
