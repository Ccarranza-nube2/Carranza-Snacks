"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getOrders, getProducts, getToppings } from "@/lib/store"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { useEffect, useState } from "react"
import { Package, DollarSign, TrendingUp, TrendingDown, AlertTriangle, ShoppingCart } from "lucide-react"

export default function EstadisticasPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <EstadisticasContent />
    </ProtectedRoute>
  )
}

function EstadisticasContent() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalIngredients: 0,
    avgOrderValue: 0,
    lowStockItems: 0,
    topProducts: [] as any[],
    bottomProducts: [] as any[],
    revenueByDay: [] as any[],
  })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = () => {
    const orders = getOrders()
    const products = getProducts()
    const ingredients = getToppings()

    // Calculate revenue metrics from delivered orders
    const deliveredOrders = orders.filter(o => o.status === "delivered")
    const totalRevenue = deliveredOrders.reduce((sum, order) => sum + order.total, 0)
    const avgOrderValue = deliveredOrders.length > 0 ? totalRevenue / deliveredOrders.length : 0

    // Count low stock items
    const lowStockItems = ingredients.filter(i => i.stock <= 10).length

    // Calculate product sales
    const productSales: { [key: string]: { name: string; sold: number } } = {}
    const productRevenue: { [key: string]: number } = {}

    orders.forEach((order) => {
      order.items.forEach((item) => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = {
            name: item.productName,
            sold: item.quantity,
          }
          productRevenue[item.productId] = item.subtotal
        } else {
          productSales[item.productId].sold += item.quantity
          productRevenue[item.productId] += item.subtotal
        }
      })
    })

    const sortedProducts = Object.values(productSales).sort((a, b) => b.sold - a.sold)
    const topProducts = sortedProducts.slice(0, 5)
    const bottomProducts = sortedProducts.slice(-3).reverse()

    // Revenue by day
    const revenueByDay: { [key: string]: number } = {}
    deliveredOrders.forEach((order) => {
      const date = new Date(order.date).toLocaleDateString()
      revenueByDay[date] = (revenueByDay[date] || 0) + order.total
    })

    const revenueByDayArray = Object.entries(revenueByDay)
      .map(([date, revenue]) => ({
        date,
        revenue: Number(revenue.toFixed(2)),
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7)

    setStats({
      totalRevenue,
      totalOrders: deliveredOrders.length,
      totalProducts: products.length,
      totalIngredients: ingredients.length,
      avgOrderValue,
      lowStockItems,
      topProducts,
      bottomProducts,
      revenueByDay: revenueByDayArray,
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-8">Estadísticas del Negocio</h1>

        {/* Top Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                Ingresos Totales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">${stats.totalRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground mt-1">{stats.totalOrders} pedidos completados</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-blue-600" />
                Promedio por Pedido
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">${stats.avgOrderValue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground mt-1">Valor promedio</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Package className="h-4 w-4 text-purple-600" />
                Stock Bajo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{stats.lowStockItems}</div>
              <p className="text-xs text-muted-foreground mt-1">{stats.totalIngredients} ingredientes totales</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                Productos Catálogo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalProducts}</div>
              <p className="text-xs text-muted-foreground mt-1">Activos en el sistema</p>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Trend */}
        <Card className="border-2 mb-6">
          <CardHeader>
            <CardTitle>Ingresos Últimos 7 Días</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.revenueByDay.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.revenueByDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                  <Line type="monotone" dataKey="revenue" stroke="#16a34a" strokeWidth={2} dot={{ fill: "#16a34a" }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-center py-8">Sin datos disponibles</p>
            )}
          </CardContent>
        </Card>

        {/* Products Analysis */}
        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <Card className="border-2">
            <CardHeader>
              <CardTitle>Top 5 - Productos Más Vendidos</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.topProducts.length > 0 ? (
                <div className="space-y-3">
                  {stats.topProducts.map((product, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="text-lg font-bold text-green-600 w-6">{idx + 1}.</div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{product.sold} unidad{product.sold !== 1 ? "es" : ""}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-600"
                            style={{
                              width: `${(product.sold / (stats.topProducts[0]?.sold || 1)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">Sin datos</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle>Alerta - Stock Bajo</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.lowStockItems > 0 ? (
                <div className="space-y-2">
                  <div className="p-4 rounded-lg bg-orange-50 border border-orange-200">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-5 w-5 text-orange-600" />
                      <div>
                        <p className="font-semibold text-orange-900">{stats.lowStockItems} ingredientes con stock bajo</p>
                        <p className="text-xs text-orange-700">≤ 10 unidades disponibles</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">
                    Revisa la sección de Inventario para más detalles y realizar un conteo físico.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-center">
                  <p className="font-semibold text-green-900">✓ Todos los ingredientes tienen stock suficiente</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Worst Performers */}
        {stats.bottomProducts.length > 0 && (
          <Card className="border-2">
            <CardHeader>
              <CardTitle>Productos Menos Vendidos - Evalúa su Permanencia</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.bottomProducts.map((product, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200">
                    <div className="flex items-center gap-3 flex-1">
                      <TrendingDown className="h-5 w-5 text-red-500" />
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sold} vendido{product.sold !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded">{product.sold} unid</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
