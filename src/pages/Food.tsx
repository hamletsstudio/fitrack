import { useState } from 'react'
import { Plus, Copy } from 'lucide-react'
import { subDays } from 'date-fns'
import { Header } from '../components/layout'
import { Card, ProgressRing, Button, DatePicker, Modal } from '../components/ui'
import { AddFoodModal, FoodList, BarcodeScanner } from '../components/food'
import { useFood } from '../hooks'
import { useAuth } from '../contexts/AuthContext'
import { calculateProgress, getDateString, formatDate } from '../lib/utils'
import type { MealType, FoodEntry, OpenFoodFactsProduct } from '../types'
import { getCaloriesFromProduct, getProductDisplayName } from '../lib/openFoodFacts'

export function Food() {
  const { profile } = useAuth()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const {
    entriesByMeal,
    customFoods,
    recentFoods,
    loading,
    totalCalories,
    totalProtein,
    totalCarbs,
    totalFat,
    addEntry,
    updateEntry,
    deleteEntry,
    addCustomFood,
    copyFromDate,
  } = useFood(selectedDate)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCopyModalOpen, setIsCopyModalOpen] = useState(false)
  const [defaultMealType, setDefaultMealType] = useState<MealType>('breakfast')
  const [editingEntry, setEditingEntry] = useState<FoodEntry | null>(null)
  const [copying, setCopying] = useState(false)

  const targetCalories = profile?.target_calories || 2000
  const progress = calculateProgress(totalCalories, targetCalories)

  function handleAddToMeal(mealType: MealType) {
    setDefaultMealType(mealType)
    setEditingEntry(null)
    setIsModalOpen(true)
  }

  function handleEdit(entry: FoodEntry) {
    setEditingEntry(entry)
    setDefaultMealType(entry.meal_type)
    setIsModalOpen(true)
  }

  async function handleAddFood(food: {
    food_name: string
    calories: number
    protein?: number
    carbs?: number
    fat?: number
    serving_size?: string
    meal_type: MealType
    barcode?: string
  }) {
    if (editingEntry) {
      await updateEntry(editingEntry.id, {
        ...food,
        date: getDateString(selectedDate),
      })
    } else {
      await addEntry({
        ...food,
        date: getDateString(selectedDate),
      })
    }
    setEditingEntry(null)
  }

  async function handleSaveCustomFood(food: Parameters<typeof addCustomFood>[0]) {
    await addCustomFood(food)
  }

  async function handleBarcodeProduct(product: OpenFoodFactsProduct) {
    const nutriments = product.nutriments || {}
    await addEntry({
      food_name: getProductDisplayName(product),
      calories: getCaloriesFromProduct(product),
      protein: nutriments.proteins_serving,
      carbs: nutriments.carbohydrates_serving,
      fat: nutriments.fat_serving,
      serving_size: product.serving_size,
      meal_type: defaultMealType,
      barcode: product.code,
      date: getDateString(selectedDate),
    })
  }

  async function handleCopyFromYesterday() {
    setCopying(true)
    const yesterday = getDateString(subDays(selectedDate, 1))
    await copyFromDate(yesterday)
    setCopying(false)
    setIsCopyModalOpen(false)
  }

  async function handleCopyMealFromYesterday(mealType: MealType) {
    setCopying(true)
    const yesterday = getDateString(subDays(selectedDate, 1))
    await copyFromDate(yesterday, mealType)
    setCopying(false)
    setIsCopyModalOpen(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Food" />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Food" />

      <div className="p-4 space-y-4">
        {/* Date Picker */}
        <DatePicker date={selectedDate} onChange={setSelectedDate} />

        {/* Calorie Summary */}
        <Card className="flex items-center gap-6">
          <ProgressRing progress={progress} size={100} strokeWidth={8}>
            <div className="text-center">
              <p className="text-2xl font-semibold text-neutral-800">{totalCalories}</p>
              <p className="text-xs text-neutral-500">of {targetCalories}</p>
            </div>
          </ProgressRing>

          <div className="flex-1 space-y-2">
            <MacroRow label="Protein" value={totalProtein} color="bg-blue-400" />
            <MacroRow label="Carbs" value={totalCarbs} color="bg-amber-400" />
            <MacroRow label="Fat" value={totalFat} color="bg-rose-400" />
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={() => {
              // Determine current meal time
              const hour = new Date().getHours()
              if (hour < 11) setDefaultMealType('breakfast')
              else if (hour < 15) setDefaultMealType('lunch')
              else if (hour < 20) setDefaultMealType('dinner')
              else setDefaultMealType('snack')
              setEditingEntry(null)
              setIsModalOpen(true)
            }}
            className="w-full"
          >
            <Plus size={18} className="mr-2" />
            Add food
          </Button>

          <Button
            variant="secondary"
            onClick={() => setIsCopyModalOpen(true)}
            className="w-full"
          >
            <Copy size={18} className="mr-2" />
            Copy meals
          </Button>
        </div>

        {/* Barcode Scanner */}
        <BarcodeScanner onProductFound={handleBarcodeProduct} />

        {/* Meals List */}
        <FoodList
          entriesByMeal={entriesByMeal}
          onDelete={deleteEntry}
          onEdit={handleEdit}
          onAddToMeal={handleAddToMeal}
        />
      </div>

      <AddFoodModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingEntry(null)
        }}
        onAdd={handleAddFood}
        onSaveCustom={handleSaveCustomFood}
        customFoods={customFoods}
        recentFoods={recentFoods}
        defaultMealType={defaultMealType}
        editingEntry={editingEntry}
      />

      {/* Copy Meals Modal */}
      <Modal
        isOpen={isCopyModalOpen}
        onClose={() => setIsCopyModalOpen(false)}
        title="Copy Meals"
      >
        <div className="space-y-4">
          <p className="text-sm text-neutral-600">
            Copy meals from {formatDate(subDays(selectedDate, 1))} to {formatDate(selectedDate)}
          </p>

          <Button
            onClick={handleCopyFromYesterday}
            loading={copying}
            className="w-full"
          >
            Copy all meals
          </Button>

          <div className="border-t border-neutral-100 pt-4">
            <p className="text-sm text-neutral-500 mb-3">Or copy specific meals:</p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                onClick={() => handleCopyMealFromYesterday('breakfast')}
                disabled={copying}
              >
                Breakfast
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleCopyMealFromYesterday('lunch')}
                disabled={copying}
              >
                Lunch
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleCopyMealFromYesterday('dinner')}
                disabled={copying}
              >
                Dinner
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleCopyMealFromYesterday('snack')}
                disabled={copying}
              >
                Snacks
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function MacroRow({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color: string
}) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${color}`} />
      <span className="text-sm text-neutral-600 flex-1">{label}</span>
      <span className="text-sm font-medium text-neutral-800">{Math.round(value)}g</span>
    </div>
  )
}
