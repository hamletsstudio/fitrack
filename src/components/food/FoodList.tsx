import { Trash2, Pencil } from 'lucide-react'
import type { FoodEntry, MealType } from '../../types'
import { MEAL_TYPES } from '../../types'

interface FoodListProps {
  entriesByMeal: Record<MealType, FoodEntry[]>
  onDelete: (id: string) => void
  onEdit: (entry: FoodEntry) => void
  onAddToMeal: (mealType: MealType) => void
}

export function FoodList({ entriesByMeal, onDelete, onEdit, onAddToMeal }: FoodListProps) {
  return (
    <div className="space-y-4">
      {MEAL_TYPES.map(({ value, label, icon }) => {
        const entries = entriesByMeal[value]
        const mealCalories = entries.reduce((sum, e) => sum + e.calories, 0)

        return (
          <div key={value} className="bg-white rounded-2xl shadow-soft overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <span>{icon}</span>
                <span className="font-medium text-neutral-800">{label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-neutral-500">{mealCalories} cal</span>
                <button
                  onClick={() => onAddToMeal(value)}
                  className="text-accent-500 text-sm font-medium hover:text-accent-600"
                >
                  + Add
                </button>
              </div>
            </div>

            {entries.length > 0 ? (
              <div className="divide-y divide-neutral-50">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors group cursor-pointer"
                    onClick={() => onEdit(entry)}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-800 text-sm truncate">
                        {entry.food_name}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {entry.calories} cal
                        {entry.serving_size && ` • ${entry.serving_size}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {entry.protein !== undefined && (
                        <div className="text-xs text-neutral-400 hidden sm:block">
                          P: {entry.protein}g
                        </div>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onEdit(entry)
                        }}
                        className="p-1.5 rounded-lg text-neutral-300 hover:text-accent-500 hover:bg-accent-50 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDelete(entry.id)
                        }}
                        className="p-1.5 rounded-lg text-neutral-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center">
                <p className="text-sm text-neutral-400">No foods logged</p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
