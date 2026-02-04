import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format, addDays, subDays, isToday, isYesterday, isTomorrow } from 'date-fns'
import { cn } from '../../lib/utils'

interface DatePickerProps {
  date: Date
  onChange: (date: Date) => void
  className?: string
}

export function DatePicker({ date, onChange, className }: DatePickerProps) {
  function getDateLabel(d: Date): string {
    if (isToday(d)) return 'Today'
    if (isYesterday(d)) return 'Yesterday'
    if (isTomorrow(d)) return 'Tomorrow'
    return format(d, 'EEE, MMM d')
  }

  return (
    <div className={cn('flex items-center justify-between bg-white rounded-xl p-2 shadow-soft', className)}>
      <button
        onClick={() => onChange(subDays(date, 1))}
        className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 transition-colors"
        aria-label="Previous day"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        onClick={() => {
          // Could open a calendar modal here
          onChange(new Date())
        }}
        className="flex-1 text-center"
      >
        <p className="font-semibold text-neutral-800">{getDateLabel(date)}</p>
        <p className="text-xs text-neutral-500">{format(date, 'MMMM d, yyyy')}</p>
      </button>

      <button
        onClick={() => onChange(addDays(date, 1))}
        className={cn(
          'p-2 rounded-lg transition-colors',
          isToday(date)
            ? 'text-neutral-300 cursor-not-allowed'
            : 'text-neutral-500 hover:bg-neutral-100'
        )}
        disabled={isToday(date)}
        aria-label="Next day"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  )
}
