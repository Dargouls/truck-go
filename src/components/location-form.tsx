"use client"

import type React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

interface FoodLocation {
  id?: string
  name: string 
  cuisine_type: string
  rating: number
}

interface LocationFormProps {
  location?: FoodLocation
  onSubmit: (location: Omit<FoodLocation, "id">) => void
  onCancel: () => void
  isLoading?: boolean
}

const cuisineTypes = [
  "Brasileira",
  "Italiana",
  "Japonesa",
  "Chinesa",
  "Mexicana",
  "Indiana",
  "Francesa",
  "Americana",
  "Árabe",
  "Tailandesa",
  "Outros",
]

export default function LocationForm({ location, onSubmit, onCancel, isLoading }: LocationFormProps) {
  const [formData, setFormData] = useState<Omit<FoodLocation, "id">>({
    name: location?.name || "", 
    cuisine_type: location?.cuisine_type || "",
    rating: location?.rating || 0,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome do Local</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ex: Restaurante do João"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="cuisine_type">Tipo de Culinária</Label>
        <Select
          value={formData.cuisine_type}
          onValueChange={(value) => setFormData({ ...formData, cuisine_type: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione o tipo" />
          </SelectTrigger>
          <SelectContent>
            {cuisineTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

       
 
      <div className="space-y-2">
        <Label htmlFor="rating">Avaliação (0-5)</Label>
        <Input
          id="rating"
          type="number"
          min="0"
          max="5"
          step="0.1"
          value={formData.rating}
          onChange={(e) => setFormData({ ...formData, rating: Number.parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? "Salvando..." : location ? "Atualizar" : "Adicionar"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
          Cancelar
        </Button>
      </div>
    </form>
  )
}
