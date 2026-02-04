import { useState } from 'react'
import { Button, Input } from '../ui'

interface CustomFoodFormProps {
  onSubmit: (food: {
    name: string
    calories: number
    protein?: number
    carbs?: number
    fat?: number
    serving_size?: string
  }) => Promise<void>
  onCancel: () => void
}

export function CustomFoodForm({ onSubmit, onCancel }: CustomFoodFormProps) {
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [servingSize, setServingSize] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    await onSubmit({
      name,
      calories: parseInt(calories) || 0,
      protein: protein ? parseFloat(protein) : undefined,
      carbs: carbs ? parseFloat(carbs) : undefined,
      fat: fat ? parseFloat(fat) : undefined,
      serving_size: servingSize || undefined,
    })

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Food name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g., Homemade granola"
        required
      />

      <Input
        label="Calories"
        type="number"
        value={calories}
        onChange={(e) => setCalories(e.target.value)}
        placeholder="0"
        required
      />

      <Input
        label="Serving size (optional)"
        value={servingSize}
        onChange={(e) => setServingSize(e.target.value)}
        placeholder="e.g., 1 cup, 100g"
      />

      <div className="grid grid-cols-3 gap-3">
        <Input
          label="Protein (g)"
          type="number"
          step="0.1"
          value={protein}
          onChange={(e) => setProtein(e.target.value)}
          placeholder="0"
        />
        <Input
          label="Carbs (g)"
          type="number"
          step="0.1"
          value={carbs}
          onChange={(e) => setCarbs(e.target.value)}
          placeholder="0"
        />
        <Input
          label="Fat (g)"
          type="number"
          step="0.1"
          value={fat}
          onChange={(e) => setFat(e.target.value)}
          placeholder="0"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" loading={loading} className="flex-1">
          Save food
        </Button>
      </div>
    </form>
  )
}
