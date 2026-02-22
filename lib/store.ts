import type { Product, Topping, Order, InventoryMovement } from "@/types"

const STORAGE_KEYS = {
  PRODUCTS: "pos_products",
  TOPPINGS: "pos_toppings",
  ORDERS: "pos_orders",
  STATS_RESET: "pos_stats_reset_date",
  MOVEMENTS: "pos_movements",
}

// Products
export function getProducts(): Product[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS)
  return data ? JSON.parse(data) : []
}

export function saveProduct(product: Product) {
  const products = getProducts()
  const index = products.findIndex((p) => p.id === product.id)
  if (index >= 0) {
    products[index] = product
  } else {
    products.push(product)
  }
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products))
}

export function deleteProduct(id: string) {
  const products = getProducts().filter((p) => p.id !== id)
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products))
}

// Ingredients
export function getToppings(): Topping[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEYS.TOPPINGS)
  return data ? JSON.parse(data) : []
}

export function saveTopping(topping: Topping) {
  const toppings = getToppings()
  const index = toppings.findIndex((t) => t.id === topping.id)
  if (index >= 0) {
    toppings[index] = topping
  } else {
    toppings.push(topping)
  }
  localStorage.setItem(STORAGE_KEYS.TOPPINGS, JSON.stringify(toppings))
}

export function updateToppingStock(id: string, newStock: number) {
  const toppings = getToppings()
  const index = toppings.findIndex((t) => t.id === id)
  if (index >= 0) {
    toppings[index].stock = Math.max(0, newStock)
    localStorage.setItem(STORAGE_KEYS.TOPPINGS, JSON.stringify(toppings))
  }
}

export function deleteTopping(id: string) {
  const toppings = getToppings().filter((t) => t.id !== id)
  localStorage.setItem(STORAGE_KEYS.TOPPINGS, JSON.stringify(toppings))
}

// Orders
export function getOrders(): Order[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEYS.ORDERS)
  return data ? JSON.parse(data) : []
}

export function saveOrder(order: Order) {
  const orders = getOrders()
  orders.push(order)
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders))
}

export function updateOrderStatus(orderId: string, status: Order["status"]) {
  const orders = getOrders()
  const order = orders.find((o) => o.id === orderId)
  if (order) {
    order.status = status
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders))
  }
}

export function getCompletedOrders(): Order[] {
  return getOrders().filter((o) => o.status === "delivered")
}

export function resetStatistics() {
  const orders = getOrders().filter((o) => o.status !== "delivered")
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders))
  localStorage.setItem(STORAGE_KEYS.STATS_RESET, new Date().toISOString())
}

// Sales Statistics
export function getStats() {
  const completedOrders = getCompletedOrders()
  const productSales = new Map<string, { name: string; quantity: number; revenue: number }>()

  completedOrders.forEach((order) => {
    order.items.forEach((item) => {
      const existing = productSales.get(item.productId)
      if (existing) {
        existing.quantity += item.quantity
        existing.revenue += item.subtotal
      } else {
        productSales.set(item.productId, {
          name: item.productName,
          quantity: item.quantity,
          revenue: item.subtotal,
        })
      }
    })
  })

  return Array.from(productSales.values()).sort((a, b) => b.revenue - a.revenue)
}

export function resetAllData() {
  if (typeof window === "undefined") return

  localStorage.removeItem(STORAGE_KEYS.PRODUCTS)
  localStorage.removeItem(STORAGE_KEYS.TOPPINGS)
  localStorage.removeItem(STORAGE_KEYS.ORDERS)
  localStorage.removeItem(STORAGE_KEYS.STATS_RESET)
}

// Inventory Movements
export function getMovements(): InventoryMovement[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEYS.MOVEMENTS)
  return data ? JSON.parse(data) : []
}

export function addMovement(movement: Omit<InventoryMovement, "id" | "timestamp">) {
  const movements = getMovements()
  const newMovement: InventoryMovement = {
    ...movement,
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
  }
  movements.push(newMovement)
  localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(movements))
  
  // Update topping stock
  const toppings = getToppings()
  const topping = toppings.find(t => t.id === movement.toppingId)
  if (topping) {
    if (movement.type === "entrada") {
      topping.stock += movement.quantity
    } else {
      topping.stock = Math.max(0, topping.stock - movement.quantity)
    }
    localStorage.setItem(STORAGE_KEYS.TOPPINGS, JSON.stringify(toppings))
  }
  
  return newMovement
}

export function getMovementsByTopping(toppingId: string): InventoryMovement[] {
  return getMovements().filter(m => m.toppingId === toppingId).sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )
}
