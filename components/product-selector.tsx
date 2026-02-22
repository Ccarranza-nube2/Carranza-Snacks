"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { X } from "lucide-react"
import type { Product, Topping } from "@/types"

interface ProductSelectorProps {
  product: Product
  toppings: Topping[]
  onAdd: (
    product: Product,
    selectedToppings: string[],
    selectedFrutas: string[],
    selectedSalsas: string[],
    selectedFrituras: string[],
    selectedAderezos: string[],
    selectedUntables: string[],
    selectedBebidas: string[],
  ) => void
  onClose: () => void
}

export function ProductSelector({ product, toppings, onAdd, onClose }: ProductSelectorProps) {
  const [selectedToppings, setSelectedToppings] = useState<string[]>([])
  const [selectedFrutas, setSelectedFrutas] = useState<string[]>([])
  const [selectedSalsas, setSelectedSalsas] = useState<string[]>([])
  const [selectedFrituras, setSelectedFrituras] = useState<string[]>([])
  const [selectedAderezos, setSelectedAderezos] = useState<string[]>([])
  const [selectedUntables, setSelectedUntables] = useState<string[]>([])
  const [selectedBebidas, setSelectedBebidas] = useState<string[]>([])

  const availableToppings = toppings.filter((t) => t.category === "topping" && product.availableToppings.includes(t.id))
  const availableFrutas = toppings.filter((t) => t.category === "fruta" && product.availableFrutas.includes(t.id))
  const availableSalsas = toppings.filter((t) => t.category === "salsa" && product.availableSalsas.includes(t.id))
  const availableFrituras = toppings.filter(
    (t) => t.category === "fritura" && product.availableFrituras?.includes(t.id),
  )
  const availableAderezos = toppings.filter(
    (t) => t.category === "aderezo" && product.availableAderezos?.includes(t.id),
  )
  const availableUntables = toppings.filter(
    (t) => t.category === "untable" && product.availableUntables?.includes(t.id),
  )
  const availableBebidas = toppings.filter((t) => t.category === "bebida" && product.availableBebidas?.includes(t.id))

  const toggleTopping = (id: string) => {
    setSelectedToppings((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]))
  }

  const toggleFruta = (id: string) => {
    setSelectedFrutas((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]))
  }

  const toggleSalsa = (id: string) => {
    setSelectedSalsas((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]))
  }

  const toggleFritura = (id: string) => {
    setSelectedFrituras((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]))
  }

  const toggleAderezo = (id: string) => {
    setSelectedAderezos((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]))
  }

  const toggleUntable = (id: string) => {
    setSelectedUntables((prev) => (prev.includes(id) ? prev.filter((u) => u !== id) : [...prev, id]))
  }

  const toggleBebida = (id: string) => {
    setSelectedBebidas((prev) => (prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]))
  }

  const handleAdd = () => {
    onAdd(
      product,
      selectedToppings,
      selectedFrutas,
      selectedSalsas,
      selectedFrituras,
      selectedAderezos,
      selectedUntables,
      selectedBebidas,
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between py-3">
          <div>
            <CardTitle className="text-lg">{product.name}</CardTitle>
            <p className="text-lg font-bold text-primary mt-1">${product.price.toFixed(2)}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4 py-4">
          {availableToppings.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold text-sm">Toppings</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {availableToppings.map((topping) => (
                  <Button
                    key={topping.id}
                    variant={selectedToppings.includes(topping.id) ? "default" : "outline"}
                    className="h-auto py-2 text-xs"
                    onClick={() => toggleTopping(topping.id)}
                    disabled={topping.stock === 0}
                  >
                    <div className="text-center">
                      <div className="font-semibold text-xs">{topping.name}</div>
                      <div className="text-xs opacity-80">S: {topping.stock}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {availableFrutas.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold text-sm">Frutas</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {availableFrutas.map((fruta) => (
                  <Button
                    key={fruta.id}
                    variant={selectedFrutas.includes(fruta.id) ? "secondary" : "outline"}
                    className="h-auto py-2 text-xs"
                    onClick={() => toggleFruta(fruta.id)}
                    disabled={fruta.stock === 0}
                  >
                    <div className="text-center">
                      <div className="font-semibold text-xs">{fruta.name}</div>
                      <div className="text-xs opacity-80">S: {fruta.stock}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {availableSalsas.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold text-sm">Salsas</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {availableSalsas.map((salsa) => (
                  <Button
                    key={salsa.id}
                    variant={selectedSalsas.includes(salsa.id) ? "default" : "outline"}
                    className="h-auto py-3 bg-accent hover:bg-accent/90"
                    onClick={() => toggleSalsa(salsa.id)}
                    disabled={salsa.stock === 0}
                  >
                    <div className="text-center">
                      <div className="font-semibold">{salsa.name}</div>
                      <div className="text-xs opacity-80">Stock: {salsa.stock}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {availableFrituras.length > 0 && (
            <div>
              <h3 className="mb-3 font-semibold text-lg">Frituras</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {availableFrituras.map((fritura) => (
                  <Button
                    key={fritura.id}
                    variant={selectedFrituras.includes(fritura.id) ? "default" : "outline"}
                    className="h-auto py-3"
                    onClick={() => toggleFritura(fritura.id)}
                    disabled={fritura.stock === 0}
                  >
                    <div className="text-center">
                      <div className="font-semibold">{fritura.name}</div>
                      <div className="text-xs opacity-80">Stock: {fritura.stock}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {availableAderezos.length > 0 && (
            <div>
              <h3 className="mb-3 font-semibold text-lg">Aderezos</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {availableAderezos.map((aderezo) => (
                  <Button
                    key={aderezo.id}
                    variant={selectedAderezos.includes(aderezo.id) ? "default" : "outline"}
                    className="h-auto py-3"
                    onClick={() => toggleAderezo(aderezo.id)}
                    disabled={aderezo.stock === 0}
                  >
                    <div className="text-center">
                      <div className="font-semibold">{aderezo.name}</div>
                      <div className="text-xs opacity-80">Stock: {aderezo.stock}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {availableUntables.length > 0 && (
            <div>
              <h3 className="mb-3 font-semibold text-lg">Untables</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {availableUntables.map((untable) => (
                  <Button
                    key={untable.id}
                    variant={selectedUntables.includes(untable.id) ? "default" : "outline"}
                    className="h-auto py-3"
                    onClick={() => toggleUntable(untable.id)}
                    disabled={untable.stock === 0}
                  >
                    <div className="text-center">
                      <div className="font-semibold">{untable.name}</div>
                      <div className="text-xs opacity-80">Stock: {untable.stock}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {availableBebidas.length > 0 && (
            <div>
              <h3 className="mb-3 font-semibold text-lg">Bebidas</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {availableBebidas.map((bebida) => (
                  <Button
                    key={bebida.id}
                    variant={selectedBebidas.includes(bebida.id) ? "default" : "outline"}
                    className="h-auto py-3"
                    onClick={() => toggleBebida(bebida.id)}
                    disabled={bebida.stock === 0}
                  >
                    <div className="text-center">
                      <div className="font-semibold">{bebida.name}</div>
                      <div className="text-xs opacity-80">Stock: {bebida.stock}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}

          <Button className="w-full" size="lg" onClick={handleAdd}>
            Agregar al Pedido
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
