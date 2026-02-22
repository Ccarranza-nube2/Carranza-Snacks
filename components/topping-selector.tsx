"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Topping } from "@/types"

interface ToppingSelectorProps {
  toppings: Topping[]
  selected: string[]
  onToggle: (id: string) => void
  category: "topping" | "fruta" | "salsa"
}

export function ToppingSelector({ toppings, selected, onToggle, category }: ToppingSelectorProps) {
  const filtered = toppings.filter((t) => t.category === category)

  if (filtered.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {filtered.map((topping) => (
          <Button
            key={topping.id}
            variant={selected.includes(topping.id) ? "default" : "outline"}
            size="sm"
            onClick={() => onToggle(topping.id)}
            disabled={topping.stock === 0}
          >
            {topping.name}
            {topping.stock === 0 && (
              <Badge variant="destructive" className="ml-2">
                Agotado
              </Badge>
            )}
          </Button>
        ))}
      </div>
    </div>
  )
}
