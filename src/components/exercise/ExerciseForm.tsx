import { useState, useEffect } from 'react'
import { Button, Input, Select } from '../ui'
import { EXERCISE_TYPES } from '../../types'
import { estimateCaloriesBurned } from '../../lib/exerciseCalories'

interface ExerciseFormProps {
  onSubmit: (exercise: {
    exercise_type: string
    duration_minutes: number
    calories_burned?: number
    notes?: string
  }) => Promise<void>
  onCancel: () => void
}

export function ExerciseForm({ onSubmit, onCancel }: ExerciseFormProps) {
  const [exerciseType, setExerciseType] = useState(EXERCISE_TYPES[0])
  const [duration, setDuration] = useState('')
  const [calories, setCalories] = useState('')
  const [caloriesManuallySet, setCaloriesManuallySet] = useState(false)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  // Auto-estimate calories when exercise type or duration changes
  useEffect(() => {
    if (!caloriesManuallySet && duration) {
      const estimated = estimateCaloriesBurned(exerciseType, parseInt(duration) || 0)
      setCalories(estimated.toString())
    }
  }, [exerciseType, duration, caloriesManuallySet])

  function handleCaloriesChange(value: string) {
    setCalories(value)
    setCaloriesManuallySet(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    await onSubmit({
      exercise_type: exerciseType,
      duration_minutes: parseInt(duration) || 0,
      calories_burned: calories ? parseInt(calories) : undefined,
      notes: notes || undefined,
    })

    setLoading(false)
  }

  const estimatedCalories = duration
    ? estimateCaloriesBurned(exerciseType, parseInt(duration) || 0)
    : 0

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Select
        label="Exercise type"
        value={exerciseType}
        onChange={(e) => {
          setExerciseType(e.target.value)
          setCaloriesManuallySet(false)
        }}
        options={EXERCISE_TYPES.map((type) => ({ value: type, label: type }))}
      />

      <Input
        label="Duration (minutes)"
        type="number"
        value={duration}
        onChange={(e) => {
          setDuration(e.target.value)
          setCaloriesManuallySet(false)
        }}
        placeholder="30"
        required
      />

      <div>
        <Input
          label="Calories burned"
          type="number"
          value={calories}
          onChange={(e) => handleCaloriesChange(e.target.value)}
          placeholder="Auto-estimated"
        />
        {duration && !caloriesManuallySet && (
          <p className="text-xs text-neutral-500 mt-1">
            Auto-estimated: ~{estimatedCalories} cal
          </p>
        )}
      </div>

      <Input
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Any notes about your workout"
      />

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" loading={loading} className="flex-1">
          Log exercise
        </Button>
      </div>
    </form>
  )
}
