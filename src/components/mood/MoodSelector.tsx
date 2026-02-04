import { cn } from '../../lib/utils'
import type { MoodEntry } from '../../types'
import { MOOD_OPTIONS } from '../../types'

interface MoodSelectorProps {
  value?: MoodEntry['mood']
  onChange: (mood: MoodEntry['mood']) => void
}

export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <div className="flex justify-between gap-2">
      {MOOD_OPTIONS.map(({ value: moodValue, emoji, label }) => (
        <button
          key={moodValue}
          onClick={() => onChange(moodValue)}
          className={cn(
            'flex-1 flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all',
            value === moodValue
              ? 'bg-accent-100 ring-2 ring-accent-500'
              : 'bg-neutral-100 hover:bg-neutral-200'
          )}
        >
          <span className="text-2xl">{emoji}</span>
          <span className="text-xs text-neutral-600">{label}</span>
        </button>
      ))}
    </div>
  )
}
