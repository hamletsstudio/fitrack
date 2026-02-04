import { useState } from 'react'
import { Plus, Clock, Flame, Trash2, Dumbbell } from 'lucide-react'
import { Header } from '../components/layout'
import { Card, CardHeader, Button, Modal, EmptyState, DatePicker } from '../components/ui'
import { ExerciseForm } from '../components/exercise'
import { useExercise } from '../hooks'
import { getDateString, formatDate } from '../lib/utils'

export function Exercise() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const { entries, loading, totalMinutes, totalCaloriesBurned, addEntry, deleteEntry } =
    useExercise(selectedDate)

  const [isModalOpen, setIsModalOpen] = useState(false)

  async function handleAddExercise(exercise: {
    exercise_type: string
    duration_minutes: number
    calories_burned?: number
    notes?: string
  }) {
    await addEntry({
      ...exercise,
      date: getDateString(selectedDate),
    })
    setIsModalOpen(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Exercise" />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Exercise" />

      <div className="p-4 space-y-4">
        {/* Date Picker */}
        <DatePicker date={selectedDate} onChange={setSelectedDate} />

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-100 flex items-center justify-center">
              <Clock size={20} className="text-accent-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-neutral-800">{totalMinutes}</p>
              <p className="text-xs text-neutral-500">minutes</p>
            </div>
          </Card>

          <Card className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <Flame size={20} className="text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-neutral-800">{totalCaloriesBurned}</p>
              <p className="text-xs text-neutral-500">calories burned</p>
            </div>
          </Card>
        </div>

        {/* Add Button */}
        <Button onClick={() => setIsModalOpen(true)} className="w-full">
          <Plus size={18} className="mr-2" />
          Log exercise
        </Button>

        {/* Exercise List */}
        <Card padding="none">
          <CardHeader title={`${formatDate(selectedDate)}'s Activity`} className="p-4 pb-0" />

          {entries.length === 0 ? (
            <EmptyState
              icon={<Dumbbell size={40} />}
              title="No exercise logged"
              description="Log your workouts to track your activity"
            />
          ) : (
            <div className="divide-y divide-neutral-50">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-neutral-800">{entry.exercise_type}</p>
                    <p className="text-sm text-neutral-500 mt-0.5">
                      {entry.duration_minutes} min
                      {entry.calories_burned && ` • ${entry.calories_burned} cal`}
                    </p>
                    {entry.notes && (
                      <p className="text-xs text-neutral-400 mt-1">{entry.notes}</p>
                    )}
                  </div>

                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="p-1.5 rounded-lg text-neutral-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Exercise">
        <ExerciseForm
          onSubmit={handleAddExercise}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  )
}
