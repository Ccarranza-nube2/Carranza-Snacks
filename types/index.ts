export interface Topping {
  id: string
  name: string
  category: "topping" | "fruta" | "salsa" | "fritura" | "aderezo" | "untable" | "bebida"
  stock: number
  unit: "unidad" | "kg" | "gramos" | "litros" | "ml" | "porciones" | "pzs"
  minStock?: number
  trackStock?: boolean // If true, stock will be deducted automatically on sales
  needsToBuy?: boolean // If true, ingredient is marked to be purchased
}

export interface Product {
  id: string
  name: string
  price: number
  category: string
  image?: string
  availableToppings: string[] // IDs of toppings
  availableFrutas: string[] // IDs of frutas
  availableSalsas: string[] // IDs of salsas
  availableFrituras: string[] // IDs of frituras
  availableAderezos: string[] // IDs of aderezos
  availableUntables: string[] // IDs of untables
  availableBebidas: string[] // IDs of bebidas
}

export interface OrderItem {
  productId: string
  productName: string
  price: number
  quantity: number
  selectedToppings: string[]
  selectedFrutas: string[]
  selectedSalsas: string[]
  selectedFrituras: string[]
  selectedAderezos: string[] // Added aderezos to support aderezos in orders
  selectedUntables: string[] // Added untables to support untables in orders
  selectedBebidas: string[] // Added bebidas to support bebidas in orders
  subtotal: number
}

export interface Order {
  id: string
  customerName: string // Changed from orderNumber to customerName
  items: OrderItem[]
  total: number
  date: string
  status: "pending" | "preparing" | "ready" | "delivered" | "cancelled"
}

export interface SalesStats {
  productId: string
  productName: string
  totalSold: number
  revenue: number
}

export interface User {
  id: string
  username: string
  passwordHash: string
  role: "admin" | "vendedor" | "cocina"
  createdAt: string
  lastLogin?: string
}

export interface Session {
  userId: string
  token: string
  expiresAt: string
}

export interface AuditLog {
  id: string
  userId: string
  username: string
  action: string
  details: string
  timestamp: string
}

export interface InventoryMovement {
  id: string
  toppingId: string
  toppingName: string
  type: "entrada" | "salida"
  quantity: number
  unit: string
  provider?: string
  notes?: string
  timestamp: string
}
