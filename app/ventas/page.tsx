"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Minus, Trash2, ShoppingCart, ChefHat, Clock, CheckCircle2, Package, User } from "lucide-react"
import type { Product, OrderItem, Topping, Order } from "@/types"
import { getProducts, getToppings, saveOrder, getOrders, updateOrderStatus } from "@/lib/store"
import { addAuditLog } from "@/lib/auth"
import { ProductSelector } from "@/components/product-selector"
import { useToast } from "@/hooks/use-toast"

export default function VentasPage() {
  return (
    <ProtectedRoute requiredRole="cocina">
      <VentasContent />
    </ProtectedRoute>
  )
}

function VentasContent() {
  const [products, setProducts] = useState<Product[]>([])
  const [toppings, setToppings] = useState<Topping[]>([])
  const [cart, setCart] = useState<OrderItem[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [customerName, setCustomerName] = useState<string>("")
  const [orders, setOrders] = useState<Order[]>([])
  const [activeTab, setActiveTab] = useState("nuevo")
  const { toast } = useToast()

  useEffect(() => {
    setProducts(getProducts())
    setToppings(getToppings())
    loadOrders()
  }, [])

  const loadOrders = () => {
    setOrders(getOrders())
  }

  const addToCart = (
    product: Product,
    selectedToppings: string[],
    selectedFrutas: string[],
    selectedSalsas: string[],
    selectedFrituras: string[],
    selectedAderezos: string[],
    selectedUntables: string[],
  ) => {
    const newItem: OrderItem = {
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity: 1,
      selectedToppings,
      selectedFrutas,
      selectedSalsas,
      selectedFrituras,
      selectedAderezos,
      selectedUntables,
      subtotal: product.price,
    }

    setCart([...cart, newItem])
    setSelectedProduct(null)
    toast({
      title: "Producto agregado",
      description: `${product.name} agregado al pedido`,
      duration: 1500,
    })
  }

  const updateQuantity = (index: number, delta: number) => {
    const newCart = [...cart]
    newCart[index].quantity = Math.max(1, newCart[index].quantity + delta)
    newCart[index].subtotal = newCart[index].price * newCart[index].quantity
    setCart(newCart)
  }

  const removeItem = (index: number) => {
    setCart(cart.filter((_, i) => i !== index))
    if (cart.length === 1) {
      setCustomerName("")
    }
  }

  const total = cart.reduce((sum, item) => sum + item.subtotal, 0)
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  const completeOrder = () => {
    if (cart.length === 0) {
      toast({
        title: "Carrito vacío",
        description: "Agrega productos antes de completar el pedido",
        variant: "destructive",
      })
      return
    }

    const order: Order = {
      id: `PED-${Date.now().toString().slice(-6)}`,
      customerName: customerName.trim() || "Pedido sin nombre",
      items: cart,
      total,
      date: new Date().toISOString(),
      status: "preparing",
    }

    saveOrder(order)
    addAuditLog("create_order", `Pedido creado: ${order.customerName} - Total: $${total.toFixed(2)}`)

    setCart([])
    setCustomerName("")
    loadOrders()
    setActiveTab("pendientes")
    toast({
      title: "Pedido enviado a preparación",
      description: `${order.customerName} - Total: $${total.toFixed(2)}`,
    })
  }

  const handleStatusChange = (orderId: string, newStatus: Order["status"]) => {
    updateOrderStatus(orderId, newStatus)
    loadOrders()

    addAuditLog("update_order_status", `Pedido ${orderId} - Estado: ${newStatus}`)

    const statusMessages = {
      preparing: "Pedido en preparación",
      ready: "Pedido listo para entregar",
      delivered: "Pedido entregado",
      cancelled: "Pedido cancelado",
    }

    toast({
      title: statusMessages[newStatus] || "Estado actualizado",
      description: `Pedido ${orderId}`,
    })
  }

  const pendingOrders = orders.filter((o) => o.status === "pending")
  const preparingOrders = orders.filter((o) => o.status === "preparing")
  const readyOrders = orders.filter((o) => o.status === "ready")

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="nuevo" className="text-base">
              <ShoppingCart className="mr-2 h-4 w-4" />
              Nuevo Pedido
            </TabsTrigger>
            <TabsTrigger value="pendientes" className="text-base">
              <ChefHat className="mr-2 h-4 w-4" />
              Pedidos en Cola
              {pendingOrders.length + preparingOrders.length + readyOrders.length > 0 && (
                <Badge className="ml-2" variant="destructive">
                  {pendingOrders.length + preparingOrders.length + readyOrders.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="nuevo">
            <div className="grid gap-4 lg:grid-cols-[1fr_400px]">
              <div>
                <h2 className="mb-4 text-lg font-semibold">Productos Disponibles</h2>
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {products.map((product) => (
                    <Card
                      key={product.id}
                      className="cursor-pointer transition-all hover:shadow-lg hover:scale-[1.03] active:scale-[0.98]"
                      onClick={() => setSelectedProduct(product)}
                    >
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-sm leading-tight line-clamp-2">{product.name}</h3>
                          <Badge variant="secondary" className="text-xs">
                            {product.category}
                          </Badge>
                          <p className="text-xl font-bold text-primary">${product.price.toFixed(2)}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
                <Card className="h-full flex flex-col shadow-lg border-2">
                  <div className="p-4 border-b bg-primary/5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5 text-primary" />
                        <h2 className="text-lg font-bold">Pedido Actual</h2>
                      </div>
                      {totalItems > 0 && (
                        <Badge variant="default" className="text-sm px-3 py-1">
                          {totalItems} {totalItems === 1 ? "item" : "items"}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4">
                    {cart.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <ShoppingCart className="h-16 w-16 text-muted-foreground/30 mb-4" />
                        <p className="text-muted-foreground text-sm">No hay productos en el pedido</p>
                        <p className="text-xs text-muted-foreground mt-1">Selecciona un producto para comenzar</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {cart.map((item, index) => (
                          <div key={index} className="space-y-2 rounded-lg border-2 p-3 bg-card shadow-sm">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm">{item.productName}</p>
                                <p className="text-xs text-muted-foreground">${item.price.toFixed(2)} c/u</p>
                                {(item.selectedToppings.length > 0 ||
                                  item.selectedFrutas.length > 0 ||
                                  item.selectedSalsas.length > 0 ||
                                  item.selectedFrituras?.length > 0 ||
                                  item.selectedAderezos?.length > 0 ||
                                  item.selectedUntables?.length > 0) && (
                                  <div className="mt-2 flex flex-wrap gap-1">
                                    {[
                                      ...item.selectedToppings,
                                      ...item.selectedFrutas,
                                      ...item.selectedSalsas,
                                      ...(item.selectedFrituras || []),
                                      ...(item.selectedAderezos || []),
                                      ...(item.selectedUntables || []),
                                    ].map((toppingId) => {
                                      const topping = toppings.find((t) => t.id === toppingId)
                                      return topping ? (
                                        <Badge key={toppingId} variant="outline" className="text-xs">
                                          {topping.name}
                                        </Badge>
                                      ) : null
                                    })}
                                  </div>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => removeItem(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t">
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8 bg-transparent"
                                  onClick={() => updateQuantity(index, -1)}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <span className="w-10 text-center font-bold text-base">{item.quantity}</span>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8 bg-transparent"
                                  onClick={() => updateQuantity(index, 1)}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                              <p className="font-bold text-base text-primary">${item.subtotal.toFixed(2)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {cart.length > 0 && (
                    <div className="border-t-2 p-3 space-y-2 bg-muted/30">
                      <div className="space-y-1">
                        <Label htmlFor="customerName" className="text-xs flex items-center gap-1">
                          <User className="h-3 w-3" />
                          Cliente (Opcional)
                        </Label>
                        <Input
                          id="customerName"
                          placeholder="Nombre..."
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="border-2 text-xs h-8"
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs py-1">
                        <span className="text-muted-foreground">Total:</span>
                        <span className="font-bold text-sm text-primary">${total.toFixed(2)}</span>
                      </div>

                      <Button className="w-full" size="lg" onClick={completeOrder}>
                        <ChefHat className="mr-2 h-5 w-5" />
                        Enviar a Cocina
                      </Button>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="pendientes">
            <div className="space-y-6">
              {pendingOrders.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="h-5 w-5 text-orange-500" />
                    <h2 className="text-xl font-bold">Pendientes</h2>
                    <Badge variant="secondary">{pendingOrders.length}</Badge>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {pendingOrders.map((order) => (
                      <OrderCard key={order.id} order={order} toppings={toppings} onStatusChange={handleStatusChange} />
                    ))}
                  </div>
                </div>
              )}

              {preparingOrders.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <ChefHat className="h-5 w-5 text-blue-500" />
                    <h2 className="text-xl font-bold">En Preparación</h2>
                    <Badge variant="secondary">{preparingOrders.length}</Badge>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {preparingOrders.map((order) => (
                      <OrderCard key={order.id} order={order} toppings={toppings} onStatusChange={handleStatusChange} />
                    ))}
                  </div>
                </div>
              )}

              {readyOrders.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Package className="h-5 w-5 text-green-500" />
                    <h2 className="text-xl font-bold">Listos para Entregar</h2>
                    <Badge variant="secondary">{readyOrders.length}</Badge>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {readyOrders.map((order) => (
                      <OrderCard key={order.id} order={order} toppings={toppings} onStatusChange={handleStatusChange} />
                    ))}
                  </div>
                </div>
              )}

              {pendingOrders.length === 0 && preparingOrders.length === 0 && readyOrders.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ChefHat className="h-20 w-20 text-muted-foreground/30 mb-4" />
                  <p className="text-xl font-semibold text-muted-foreground">No hay pedidos pendientes</p>
                  <p className="text-sm text-muted-foreground mt-2">Los nuevos pedidos aparecerán aquí</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {selectedProduct && (
        <ProductSelector
          product={selectedProduct}
          toppings={toppings}
          onAdd={addToCart}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  )
}

function OrderCard({
  order,
  toppings,
  onStatusChange,
}: {
  order: Order
  toppings: Topping[]
  onStatusChange: (orderId: string, status: Order["status"]) => void
}) {
  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-orange-500"
      case "preparing":
        return "bg-blue-500"
      case "ready":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const getNextAction = (status: Order["status"]) => {
    switch (status) {
      case "preparing":
        return { label: "Marcar como Listo", nextStatus: "ready" as const, icon: CheckCircle2 }
      case "ready":
        return { label: "Entregar", nextStatus: "delivered" as const, icon: Package }
      default:
        return null
    }
  }

  const nextAction = getNextAction(order.status)
  const Icon = nextAction?.icon

  return (
    <Card className="overflow-hidden">
      <div className={`h-2 ${getStatusColor(order.status)}`} />
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-bold text-lg">{order.customerName}</span>
          </div>
          <span className="text-xs text-muted-foreground">
            {new Date(order.date).toLocaleTimeString("es-MX", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        <div className="space-y-3 mb-4">
          {order.items.map((item, idx) => (
            <div key={idx} className="text-sm">
              <div className="flex justify-between items-start mb-1">
                <span className="font-semibold">
                  {item.quantity}x {item.productName}
                </span>
                <span className="font-semibold">${item.subtotal.toFixed(2)}</span>
              </div>
              {(item.selectedToppings.length > 0 ||
                item.selectedFrutas.length > 0 ||
                item.selectedSalsas.length > 0 ||
                item.selectedFrituras?.length > 0 ||
                item.selectedAderezos?.length > 0 ||
                item.selectedUntables?.length > 0) && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {[
                    ...item.selectedToppings,
                    ...item.selectedFrutas,
                    ...item.selectedSalsas,
                    ...(item.selectedFrituras || []),
                    ...(item.selectedAderezos || []),
                    ...(item.selectedUntables || []),
                  ].map((toppingId) => {
                    const topping = toppings.find((t) => t.id === toppingId)
                    return topping ? (
                      <Badge key={toppingId} variant="outline" className="text-xs">
                        {topping.name}
                      </Badge>
                    ) : null
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t mb-3">
          <span className="font-bold">Total:</span>
          <span className="text-xl font-bold text-primary">${order.total.toFixed(2)}</span>
        </div>

        {nextAction && Icon && (
          <Button className="w-full" onClick={() => onStatusChange(order.id, nextAction.nextStatus)}>
            <Icon className="mr-2 h-4 w-4" />
            {nextAction.label}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
