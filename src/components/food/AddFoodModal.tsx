import { useState, useEffect } from 'react'
import { Plus, Bookmark, Clock } from 'lucide-react'
import { Modal, Button, Input, Select } from '../ui'
import { FoodSearch } from './FoodSearch'
import { CustomFoodForm } from './CustomFoodForm'
import { getCaloriesFromProduct, getProductDisplayName } from '../../lib/openFoodFacts'
import type { OpenFoodFactsProduct, CustomFood, MealType, FoodEntry } from '../../types'
import { MEAL_TYPES } from '../../types'

type Tab = 'recent' | 'search' | 'saved' | 'custom'

interface AddFoodModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (food: {
    food_name: string
    calories: number
    protein?: number
    carbs?: number
    fat?: number
    serving_size?: string
    meal_type: MealType
    barcode?: string
  }) => Promise<void>
  onSaveCustom: (food: {
    name: string
    calories: number
    protein?: number
    carbs?: number
    fat?: number
    serving_size?: string
  }) => Promise<void>
  customFoods: CustomFood[]
  recentFoods: FoodEntry[]
  defaultMealType: MealType
  editingEntry?: FoodEntry | null
}

export function AddFoodModal({
  isOpen,
  onClose,
  onAdd,
  onSaveCustom,
  customFoods,
  recentFoods,
  defaultMealType,
  editingEntry,
}: AddFoodModalProps) {
  const [tab, setTab] = useState<Tab>('recent')
  const [mealType, setMealType] = useState<MealType>(defaultMealType)
  const [selectedProduct, setSelectedProduct] = useState<OpenFoodFactsProduct | null>(null)
  const [servings, setServings] = useState('1')
  const [customCalories, setCustomCalories] = useState<string | null>(null)

  // Edit mode state
  const [editName, setEditName] = useState('')
  const [editCalories, setEditCalories] = useState('')
  const [editProtein, setEditProtein] = useState('')
  const [editCarbs, setEditCarbs] = useState('')
  const [editFat, setEditFat] = useState('')
  const [editServing, setEditServing] = useState('')

  // Reset state when modal opens/closes or editing changes
  useEffect(() => {
    if (isOpen) {
      setMealType(defaultMealType)
      setSelectedProduct(null)
      setServings('1')

      if (editingEntry) {
        setTab('custom') // Use custom tab for editing
        setEditName(editingEntry.food_name)
        setEditCalories(editingEntry.calories.toString())
        setEditProtein(editingEntry.protein?.toString() || '')
        setEditCarbs(editingEntry.carbs?.toString() || '')
        setEditFat(editingEntry.fat?.toString() || '')
        setEditServing(editingEntry.serving_size || '')
      } else {
        setTab(recentFoods.length > 0 ? 'recent' : 'search')
        setEditName('')
        setEditCalories('')
        setEditProtein('')
        setEditCarbs('')
        setEditFat('')
        setEditServing('')
      }
    }
  }, [isOpen, editingEntry, defaultMealType, recentFoods.length])

  function handleSelectProduct(product: OpenFoodFactsProduct) {
    setSelectedProduct(product)
    setServings('1')
    setCustomCalories(null)
  }

  // Calculate calories based on servings
  function getCalculatedCalories(): number {
    if (!selectedProduct) return 0
    const baseCalories = getCaloriesFromProduct(selectedProduct)
    return Math.round(baseCalories * (parseFloat(servings) || 1))
  }

  // Handle servings change - recalculate calories
  function handleServingsChange(value: string) {
    setServings(value)
    setCustomCalories(null) // Reset custom calories when servings change
  }

  // Handle calories change - recalculate servings
  function handleCaloriesChange(value: string) {
    setCustomCalories(value)
    if (selectedProduct && value) {
      const baseCalories = getCaloriesFromProduct(selectedProduct)
      if (baseCalories > 0) {
        const newServings = parseFloat(value) / baseCalories
        setServings(newServings.toFixed(2))
      }
    }
  }

  // Get final calories (custom if set, otherwise calculated)
  function getFinalCalories(): number {
    if (customCalories !== null && customCalories !== '') {
      return parseInt(customCalories) || 0
    }
    return getCalculatedCalories()
  }

  async function handleAddSelected() {
    if (!selectedProduct) return

    const multiplier = parseFloat(servings) || 1
    const nutriments = selectedProduct.nutriments || {}
    const finalCalories = getFinalCalories()

    await onAdd({
      food_name: getProductDisplayName(selectedProduct),
      calories: finalCalories,
      protein: nutriments.proteins_serving
        ? Math.round(nutriments.proteins_serving * multiplier * 10) / 10
        : undefined,
      carbs: nutriments.carbohydrates_serving
        ? Math.round(nutriments.carbohydrates_serving * multiplier * 10) / 10
        : undefined,
      fat: nutriments.fat_serving
        ? Math.round(nutriments.fat_serving * multiplier * 10) / 10
        : undefined,
      serving_size: `${servings}x ${selectedProduct.serving_size || 'serving'}`,
      meal_type: mealType,
      barcode: selectedProduct.code,
    })

    setSelectedProduct(null)
    setServings('1')
    setCustomCalories(null)
    onClose()
  }

  async function handleAddRecentFood(food: FoodEntry) {
    await onAdd({
      food_name: food.food_name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      serving_size: food.serving_size,
      meal_type: mealType,
      barcode: food.barcode,
    })
    onClose()
  }

  async function handleAddCustomFood(food: CustomFood) {
    await onAdd({
      food_name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      serving_size: food.serving_size,
      meal_type: mealType,
    })
    onClose()
  }

  async function handleSaveCustomFood(food: Parameters<typeof onSaveCustom>[0]) {
    await onSaveCustom(food)
    setTab('saved')
  }

  async function handleSaveEdit() {
    await onAdd({
      food_name: editName,
      calories: parseInt(editCalories) || 0,
      protein: editProtein ? parseFloat(editProtein) : undefined,
      carbs: editCarbs ? parseFloat(editCarbs) : undefined,
      fat: editFat ? parseFloat(editFat) : undefined,
      serving_size: editServing || undefined,
      meal_type: mealType,
    })
    onClose()
  }

  const isEditing = !!editingEntry

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Food' : 'Add Food'}
      size="lg"
    >
      <div className="space-y-4">
        <Select
          label="Meal"
          value={mealType}
          onChange={(e) => setMealType(e.target.value as MealType)}
          options={MEAL_TYPES.map((m) => ({ value: m.value, label: `${m.icon} ${m.label}` }))}
        />

        {isEditing ? (
          // Edit mode - show form with current values
          <div className="space-y-4">
            <Input
              label="Food name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
            />

            <Input
              label="Calories"
              type="number"
              value={editCalories}
              onChange={(e) => setEditCalories(e.target.value)}
              required
            />

            <Input
              label="Serving size"
              value={editServing}
              onChange={(e) => setEditServing(e.target.value)}
              placeholder="e.g., 1 cup, 100g"
            />

            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Protein (g)"
                type="number"
                step="0.1"
                value={editProtein}
                onChange={(e) => setEditProtein(e.target.value)}
              />
              <Input
                label="Carbs (g)"
                type="number"
                step="0.1"
                value={editCarbs}
                onChange={(e) => setEditCarbs(e.target.value)}
              />
              <Input
                label="Fat (g)"
                type="number"
                step="0.1"
                value={editFat}
                onChange={(e) => setEditFat(e.target.value)}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} className="flex-1">
                Save changes
              </Button>
            </div>
          </div>
        ) : (
          // Add mode - show tabs
          <>
            <div className="flex gap-2 border-b border-neutral-100 pb-3 overflow-x-auto no-scrollbar">
              {recentFoods.length > 0 && (
                <button
                  onClick={() => setTab('recent')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    tab === 'recent'
                      ? 'bg-accent-100 text-accent-700'
                      : 'text-neutral-500 hover:bg-neutral-100'
                  }`}
                >
                  <Clock size={14} className="inline mr-1.5 -mt-0.5" />
                  Recent
                </button>
              )}
              <button
                onClick={() => setTab('search')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  tab === 'search'
                    ? 'bg-accent-100 text-accent-700'
                    : 'text-neutral-500 hover:bg-neutral-100'
                }`}
              >
                Search
              </button>
              <button
                onClick={() => setTab('saved')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  tab === 'saved'
                    ? 'bg-accent-100 text-accent-700'
                    : 'text-neutral-500 hover:bg-neutral-100'
                }`}
              >
                <Bookmark size={14} className="inline mr-1.5 -mt-0.5" />
                Saved
              </button>
              <button
                onClick={() => setTab('custom')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  tab === 'custom'
                    ? 'bg-accent-100 text-accent-700'
                    : 'text-neutral-500 hover:bg-neutral-100'
                }`}
              >
                <Plus size={14} className="inline mr-1.5 -mt-0.5" />
                Custom
              </button>
            </div>

            {tab === 'recent' && (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {recentFoods.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => handleAddRecentFood(food)}
                    className="w-full p-3 rounded-xl border border-neutral-200 text-left hover:bg-neutral-50 transition-colors"
                  >
                    <p className="font-medium text-neutral-800 text-sm truncate">
                      {food.food_name}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {food.calories} cal
                      {food.serving_size && ` • ${food.serving_size}`}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {tab === 'search' && (
              <>
                <FoodSearch onSelect={handleSelectProduct} />

                {selectedProduct && (
                  <div className="p-4 rounded-xl bg-accent-50 border border-accent-200">
                    <p className="font-medium text-neutral-800">
                      {getProductDisplayName(selectedProduct)}
                    </p>
                    <p className="text-sm text-neutral-500 mt-1">
                      {getCaloriesFromProduct(selectedProduct)} cal per serving
                      {selectedProduct.serving_size && ` (${selectedProduct.serving_size})`}
                    </p>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <Input
                        label="Servings"
                        type="number"
                        step="0.25"
                        min="0.25"
                        value={servings}
                        onChange={(e) => handleServingsChange(e.target.value)}
                      />
                      <Input
                        label="Calories"
                        type="number"
                        value={customCalories !== null ? customCalories : getCalculatedCalories().toString()}
                        onChange={(e) => handleCaloriesChange(e.target.value)}
                      />
                    </div>

                    <p className="text-xs text-neutral-500 mt-2">
                      Adjust servings or calories — they sync automatically
                    </p>

                    <Button onClick={handleAddSelected} className="w-full mt-3">
                      Add {getFinalCalories()} cal
                    </Button>
                  </div>
                )}
              </>
            )}

            {tab === 'saved' && (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {customFoods.length === 0 ? (
                  <p className="text-sm text-neutral-500 text-center py-8">
                    No saved foods yet. Create a custom food to save it for quick access.
                  </p>
                ) : (
                  customFoods.map((food) => (
                    <button
                      key={food.id}
                      onClick={() => handleAddCustomFood(food)}
                      className="w-full p-3 rounded-xl border border-neutral-200 text-left hover:bg-neutral-50 transition-colors"
                    >
                      <p className="font-medium text-neutral-800">{food.name}</p>
                      <p className="text-sm text-neutral-500 mt-0.5">
                        {food.calories} cal
                        {food.serving_size && ` • ${food.serving_size}`}
                      </p>
                    </button>
                  ))
                )}
              </div>
            )}

            {tab === 'custom' && (
              <CustomFoodForm
                onSubmit={handleSaveCustomFood}
                onCancel={() => setTab('search')}
              />
            )}
          </>
        )}
      </div>
    </Modal>
  )
}
