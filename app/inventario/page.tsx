"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Minus, Search, Package, AlertTriangle, DollarSign, Trash2, FileText } from "lucide-react"
import type { Topping, InventoryMovement } from "@/types"
import { getToppings, addMovement, getMovements } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

const CATEGORY_COLORS: { [key: string]: string } = {
  topping: "bg-pink-100 text-pink-900 border-pink-300",
  fruta: "bg-yellow-100 text-yellow-900 border-yellow-300",
  salsa: "bg-red-100 text-red-900 border-red-300",
  fritura: "bg-amber-100 text-amber-900 border-amber-300",
  aderezo: "bg-blue-100 text-blue-900 border-blue-300",
  untable: "bg-purple-100 text-purple-900 border-purple-300",
  bebida: "bg-cyan-100 text-cyan-900 border-cyan-300",
}

export default function InventarioPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <InventarioContent />
    </ProtectedRoute>
  )
}

interface MissingItem {
  id: string
  toppingId: string
  toppingName: string
  quantity: number
  unit: string
}

function InventarioContent() {
  const [toppings, setToppings] = useState<Topping[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("todos")
  const [showLowStock, setShowLowStock] = useState(false)
  const [movements, setMovements] = useState<InventoryMovement[]>([])
  const [openMovementQuickDialog, setOpenMovementQuickDialog] = useState<{ toppingId: string; type: "entrada" | "salida" } | null>(null)
  const [quickMovementQuantity, setQuickMovementQuantity] = useState(1)
  const [faltantes, setFaltantes] = useState<MissingItem[]>([])
  const [selectedToppingId, setSelectedToppingId] = useState("")
  const [faltantesQuantity, setFaltantesQuantity] = useState(1)
  const { toast } = useToast()

  useEffect(() => {
    refreshData()
  }, [])

  const refreshData = () => {
    const allToppings = getToppings()
    setToppings(allToppings)
    setMovements(getMovements())
  }

  const getCategories = () => {
    const cats = Array.from(new Set(toppings.map(t => t.category)))
    return cats
  }

  const filteredToppings = toppings.filter(topping => {
    const matchesSearch = topping.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "todos" || topping.category === selectedCategory
    const matchesLowStock = !showLowStock || topping.stock <= (topping.minStock || 10)
    return matchesSearch && matchesCategory && matchesLowStock
  })

  const handleQuickMovement = () => {
    if (!openMovementQuickDialog || quickMovementQuantity <= 0) {
      toast({
        title: "Error",
        description: "Cantidad inválida",
        variant: "destructive",
      })
      return
    }

    const topping = toppings.find(t => t.id === openMovementQuickDialog.toppingId)
    if (!topping) return

    addMovement({
      toppingId: openMovementQuickDialog.toppingId,
      toppingName: topping.name,
      type: openMovementQuickDialog.type,
      quantity: quickMovementQuantity,
      unit: topping.unit,
    })

    toast({
      title: "Movimiento registrado",
      description: `${openMovementQuickDialog.type === "entrada" ? "+" : "-"}${quickMovementQuantity} ${topping.unit} de ${topping.name}`,
    })

    setQuickMovementQuantity(1)
    setOpenMovementQuickDialog(null)
    refreshData()
  }

  const handleAddMissingItem = () => {
    if (!selectedToppingId || faltantesQuantity <= 0) {
      toast({
        title: "Error",
        description: "Selecciona ingrediente y cantidad",
        variant: "destructive",
      })
      return
    }

    const topping = toppings.find(t => t.id === selectedToppingId)
    if (!topping) return

    const newMissingItem: MissingItem = {
      id: Date.now().toString(),
      toppingId: selectedToppingId,
      toppingName: topping.name,
      quantity: faltantesQuantity,
      unit: topping.unit,
    }

    setFaltantes([...faltantes, newMissingItem])
    setSelectedToppingId("")
    setFaltantesQuantity(1)
    toast({
      title: "Agregado",
      description: `${topping.name} agregado a faltantes`,
    })
  }

  const handleRemoveMissingItem = (id: string) => {
    setFaltantes(faltantes.filter(item => item.id !== id))
    toast({
      title: "Removido",
      description: "Item removido de faltantes",
    })
  }

const generatePurchaseOrder = () => {
  if (faltantes.length === 0) {
    toast({
      title: "Error",
      description: "No hay ingredientes faltantes para generar la orden",
      variant: "destructive",
    })
    return
  }

  // Crear nuevo documento PDF
  const doc = new jsPDF()
  
  // Título
  doc.setFontSize(18)
  doc.setTextColor(40, 40, 40)
  doc.text("LISTA DE INGREDIENTES FALTANTES", 105, 20, { align: "center" })
  
  // Fecha
  const today = new Date()
  const fecha = today.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  })
  
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`Fecha: ${fecha}`, 20, 30)
  
  // Tabla de productos
  const tableColumn = ["Cantidad", "Unidad", "Producto"]
  const tableRows = faltantes.map(item => [
    item.quantity.toString(),
    item.unit,
    item.toppingName
  ])
  
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    theme: "striped",
    headStyles: {
      fillColor: [220, 38, 38], // Rojo
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center"
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 30 },
      1: { halign: "center", cellWidth: 30 },
      2: { halign: "left", cellWidth: "auto" }
    },
    styles: {
      fontSize: 10,
      cellPadding: 5
    },
    didDrawPage: (data) => {
      // Número de página
      doc.setFontSize(8)
      doc.setTextColor(150, 150, 150)
      doc.text(
        `Página ${data.pageNumber}`,
        data.settings.margin.left,
        doc.internal.pageSize.height - 10
      )
    }
  })

  // Total de productos al final
  const finalY = (doc as any).lastAutoTable.finalY || 150
  
  doc.setFontSize(10)
  doc.setTextColor(60, 60, 60)
  doc.text(`Total de productos: ${faltantes.length}`, 20, finalY + 10)

  // Guardar el PDF
  doc.save(`faltantes-${today.getTime()}.pdf`)
  
  toast({
    title: "PDF Generado",
    description: `Lista de ${faltantes.length} producto(s) faltantes generada`,
  })
}

  const getStockColor = (stock: number, minStock?: number) => {
    const min = minStock || 10
    if (stock === 0) return "bg-red-500 text-white"
    if (stock <= min) return "bg-yellow-500 text-white"
    return "bg-green-500 text-white"
  }

  const getStockLabel = (stock: number, minStock?: number) => {
    const min = minStock || 10
    if (stock === 0) return "Sin stock"
    if (stock <= min) return "Bajo"
    return "OK"
  }

  const lowStockCount = toppings.filter(t => t.stock <= (t.minStock || 10)).length
  const totalInventoryValue = toppings.reduce((sum, t) => sum + (t.stock * (Math.random() * 100 + 50)), 0)

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Control de Inventario</h1>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card className="border-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Package className="h-5 w-5 text-blue-600" />
                Total Ingredientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{toppings.length}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                Bajo Stock
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{lowStockCount}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                Valor Inventario
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">${totalInventoryValue.toFixed(0)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Stock Table (2/3 width) */}
          <div className="lg:col-span-2 space-y-4">
            {/* Search and Filters */}
            <div className="flex gap-4 items-center flex-wrap">
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar ingrediente..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="lowStock"
                  checked={showLowStock}
                  onCheckedChange={(checked) => setShowLowStock(checked as boolean)}
                />
                <label htmlFor="lowStock" className="text-sm font-medium cursor-pointer whitespace-nowrap">
                  Solo stock bajo
                </label>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              <Button
                variant={selectedCategory === "todos" ? "default" : "outline"}
                onClick={() => setSelectedCategory("todos")}
                size="sm"
              >
                Todos
              </Button>
              {getCategories().map(cat => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  onClick={() => setSelectedCategory(cat)}
                  size="sm"
                  className={selectedCategory === cat ? "" : "text-muted-foreground"}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Button>
              ))}
            </div>

            {/* Stock Table */}
            <Card className="border-2">
              <CardHeader className="py-4">
                <CardTitle className="text-lg">Stock de todos los ingredientes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white z-10">
                      <tr className="border-b-2">
                        <th className="text-left py-3 px-4 font-semibold">Ingrediente</th>
                        <th className="text-left py-3 px-4 font-semibold">Categoría</th>
                        <th className="text-center py-3 px-4 font-semibold">Stock</th>
                        <th className="text-center py-3 px-4 font-semibold">Unidad</th>
                        <th className="text-center py-3 px-4 font-semibold">Estado</th>
                        <th className="text-center py-3 px-4 font-semibold">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredToppings.map(topping => (
                        <tr key={topping.id} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-4">
                            <p className="font-medium">{topping.name}</p>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={`border ${CATEGORY_COLORS[topping.category]}`}>
                              {topping.category}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-center font-bold">{topping.stock}</td>
                          <td className="py-3 px-4 text-center text-muted-foreground">{topping.unit}</td>
                          <td className="py-3 px-4">
                            <div className="flex justify-center">
                              <Badge className={`text-white font-semibold ${getStockColor(topping.stock, topping.minStock)}`}>
                                {getStockLabel(topping.stock, topping.minStock)}
                              </Badge>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-2 flex-wrap">
                              <Dialog open={openMovementQuickDialog?.toppingId === topping.id && openMovementQuickDialog?.type === "entrada"} onOpenChange={(open) => {
                                if (!open) setOpenMovementQuickDialog(null)
                              }}>
                                <DialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    className="gap-1 bg-green-600 hover:bg-green-700"
                                    onClick={() => setOpenMovementQuickDialog({ toppingId: topping.id, type: "entrada" })}
                                  >
                                    <Plus className="h-3 w-3" />
                                    Entrada
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-sm">
                                  <DialogHeader>
                                    <DialogTitle>Registrar Entrada - {topping.name}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <Label>Cantidad</Label>
                                      <Input
                                        type="number"
                                        min="1"
                                        value={quickMovementQuantity}
                                        onChange={(e) => setQuickMovementQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="mt-1"
                                      />
                                    </div>
                                    <p className="text-sm text-muted-foreground">Unidad: {topping.unit}</p>
                                    <div className="flex gap-2">
                                      <Button variant="outline" className="flex-1" onClick={() => setOpenMovementQuickDialog(null)}>
                                        Cancelar
                                      </Button>
                                      <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleQuickMovement}>
                                        Confirmar
                                      </Button>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>

                              <Dialog open={openMovementQuickDialog?.toppingId === topping.id && openMovementQuickDialog?.type === "salida"} onOpenChange={(open) => {
                                if (!open) setOpenMovementQuickDialog(null)
                              }}>
                                <DialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    className="gap-1 bg-red-600 hover:bg-red-700"
                                    onClick={() => setOpenMovementQuickDialog({ toppingId: topping.id, type: "salida" })}
                                  >
                                    <Minus className="h-3 w-3" />
                                    Salida
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-sm">
                                  <DialogHeader>
                                    <DialogTitle>Registrar Salida - {topping.name}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <Label>Cantidad</Label>
                                      <Input
                                        type="number"
                                        min="1"
                                        value={quickMovementQuantity}
                                        onChange={(e) => setQuickMovementQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="mt-1"
                                      />
                                    </div>
                                    <p className="text-sm text-muted-foreground">Unidad: {topping.unit}</p>
                                    <div className="flex gap-2">
                                      <Button variant="outline" className="flex-1" onClick={() => setOpenMovementQuickDialog(null)}>
                                        Cancelar
                                      </Button>
                                      <Button className="flex-1 bg-red-600 hover:bg-red-700" onClick={handleQuickMovement}>
                                        Confirmar
                                      </Button>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredToppings.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No se encontraron ingredientes con los filtros seleccionados
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Faltantes Section (1/3 width) */}
          <div className="lg:col-span-1">
            <Card className="border-2 sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  Ingredientes Faltantes
                  {faltantes.length > 0 && (
                    <Badge variant="destructive" className="ml-2">
                      {faltantes.length}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Add Missing Item Form */}
                  <div className="space-y-3 p-4 bg-muted rounded-lg">
                    <div>
                      <Label className="text-sm">Ingrediente</Label>
                      <select
                        value={selectedToppingId}
                        onChange={(e) => setSelectedToppingId(e.target.value)}
                        className="w-full border rounded-md p-2 text-sm mt-1"
                      >
                        <option value="">Selecciona ingrediente</option>
                        {toppings.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label className="text-sm">Cantidad Faltante</Label>
                      <Input
                        type="number"
                        min="1"
                        value={faltantesQuantity}
                        onChange={(e) => setFaltantesQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="mt-1"
                      />
                    </div>
                    {selectedToppingId && (
                      <p className="text-xs text-muted-foreground">
                        Unidad: {toppings.find(t => t.id === selectedToppingId)?.unit}
                      </p>
                    )}
                    <Button onClick={handleAddMissingItem} className="w-full gap-2 mt-2">
                      <Plus className="h-4 w-4" />
                      Agregar a faltantes
                    </Button>
                  </div>

                  {/* Missing Items List */}
                  <div className="mt-4">
                    <h3 className="text-sm font-medium mb-3">Lista de faltantes ({faltantes.length})</h3>
                    {faltantes.length > 0 ? (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                        {faltantes.map(item => (
                          <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border bg-yellow-50 border-yellow-200">
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm truncate">{item.toppingName}</p>
                              <p className="text-xs text-muted-foreground">
                                Cantidad: {item.quantity} {item.unit}
                              </p>
                            </div>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleRemoveMissingItem(item.id)}
                              className="ml-2 flex-shrink-0"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground border rounded-lg bg-gray-50">
                        <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm">Sin ingredientes</p>
                        <p className="text-xs">marcados como faltantes</p>
                      </div>
                    )}
                  </div>

                  {/* Generate Purchase Order Button */}
                  {faltantes.length > 0 && (
                    <div className="pt-4 border-t space-y-2">
                      <Button 
                        variant="default" 
                        className="w-full gap-2 bg-blue-600 hover:bg-blue-700"
                        onClick={generatePurchaseOrder}
                      >
                        <FileText className="h-4 w-4" />
                        Generar orden de compra PDF
                      </Button>
                      <p className="text-xs text-center text-muted-foreground">
                        Se generará un PDF con {faltantes.length} producto(s)
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}