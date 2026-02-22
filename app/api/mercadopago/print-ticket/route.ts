import { NextResponse } from "next/server"
import type { Order } from "@/types"

export async function POST(request: Request) {
  try {
    const { order }: { order: Order } = await request.json()

    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN
    const deviceId = process.env.MERCADO_PAGO_DEVICE_ID

    if (!accessToken || !deviceId) {
      return NextResponse.json(
        { error: "Mercado Pago no está configurado. Agrega las variables de entorno." },
        { status: 500 },
      )
    }

    // Format ticket content
    const ticketLines = [
      "================================",
      "       TICKET DE PEDIDO",
      "================================",
      "",
      `Pedido: ${order.orderNumber || order.id}`,
      `Fecha: ${new Date(order.createdAt || order.date).toLocaleString("es-MX")}`,
      "",
      "--------------------------------",
      "PRODUCTOS",
      "--------------------------------",
      "",
    ]

    order.items.forEach((item) => {
      ticketLines.push(`${item.quantity}x ${item.productName}`)
      ticketLines.push(`   $${item.price.toFixed(2)} c/u`)

      if (
        item.selectedToppings?.length > 0 ||
        item.selectedFrutas?.length > 0 ||
        item.selectedSalsas?.length > 0 ||
        item.selectedFrituras?.length > 0
      ) {
        ticketLines.push("   Extras:")
        const allExtras = [
          ...(item.selectedToppings || []),
          ...(item.selectedFrutas || []),
          ...(item.selectedSalsas || []),
          ...(item.selectedFrituras || []),
        ]
        allExtras.forEach((extra) => {
          ticketLines.push(`   - ${extra}`)
        })
      }

      ticketLines.push(`   Subtotal: $${item.subtotal.toFixed(2)}`)
      ticketLines.push("")
    })

    ticketLines.push("--------------------------------")
    ticketLines.push(`TOTAL: $${order.total.toFixed(2)}`)
    ticketLines.push("================================")
    ticketLines.push("")
    ticketLines.push("   Gracias por su compra!")
    ticketLines.push("")

    const ticketText = ticketLines.join("\n")

    // Send to Mercado Pago Point API
    const response = await fetch(`https://api.mercadopago.com/point/integration-api/devices/${deviceId}/print`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: ticketText,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error("[v0] Mercado Pago error:", error)
      return NextResponse.json(
        { error: "Error al imprimir ticket en Mercado Pago", details: error },
        { status: response.status },
      )
    }

    const result = await response.json()
    return NextResponse.json({ success: true, result })
  } catch (error) {
    console.error("[v0] Error printing ticket:", error)
    return NextResponse.json({ error: "Error al procesar la solicitud de impresión" }, { status: 500 })
  }
}
