import { useState } from 'react'
import { format } from 'date-fns'
import { Droplet, Calendar, Check, X } from 'lucide-react'

interface PeriodLoggerProps {
  isOnPeriod: boolean
  currentPeriodStart?: string
  onStartPeriod: (date: Date, flow: 'light' | 'medium' | 'heavy' | 'spotting') => void
  onEndPeriod: (date: Date) => void
  onCancel: () => void
}

const flowOptions: { value: 'light' | 'medium' | 'heavy' | 'spotting'; label: string; color: string }[] = [
  { value: 'spotting', label: 'Spotting', color: 'bg-rose-200' },
  { value: 'light', label: 'Light', color: 'bg-rose-300' },
  { value: 'medium', label: 'Medium', color: 'bg-rose-400' },
  { value: 'heavy', label: 'Heavy', color: 'bg-rose-500' },
]

export function PeriodLogger({
  isOnPeriod,
  currentPeriodStart,
  onStartPeriod,
  onEndPeriod,
  onCancel,
}: PeriodLoggerProps) {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [flow, setFlow] = useState<'light' | 'medium' | 'heavy' | 'spotting'>('medium')

  const handleSubmit = () => {
    const selectedDate = new Date(date + 'T12:00:00')
    if (isOnPeriod) {
      onEndPeriod(selectedDate)
    } else {
      onStartPeriod(selectedDate, flow)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
      <div className="p-4 border-b border-neutral-200 bg-rose-50">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-rose-100">
            <Droplet className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h3 className="font-semibold text-neutral-800">
              {isOnPeriod ? 'End Period' : 'Start Period'}
            </h3>
            {isOnPeriod && currentPeriodStart && (
              <p className="text-sm text-neutral-600">
                Started {format(new Date(currentPeriodStart), 'MMM d')}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Date Selection */}
        <div>
          <label className="text-sm font-medium text-neutral-600 mb-2 block">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {isOnPeriod ? 'End Date' : 'Start Date'}
            </div>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={format(new Date(), 'yyyy-MM-dd')}
            className="w-full px-3 py-2.5 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Flow Intensity (only for starting) */}
        {!isOnPeriod && (
          <div>
            <label className="text-sm font-medium text-neutral-600 mb-2 block">
              Flow Intensity
            </label>
            <div className="grid grid-cols-4 gap-2">
              {flowOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFlow(option.value)}
                  className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    flow === option.value
                      ? `${option.color} text-white ring-2 ring-offset-2 ring-rose-400`
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-neutral-200 flex gap-2">
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 px-4 bg-neutral-100 text-neutral-700 rounded-xl font-medium flex items-center justify-center gap-2"
        >
          <X className="w-4 h-4" />
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="flex-1 py-2.5 px-4 bg-rose-500 text-white rounded-xl font-medium flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4" />
          {isOnPeriod ? 'End Period' : 'Start Period'}
        </button>
      </div>
    </div>
  )
}
