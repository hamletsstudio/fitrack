import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { CYCLE_SYMPTOMS, SymptomId } from '../../lib/cyclePhases'

interface SymptomTrackerProps {
  selectedSymptoms: SymptomId[]
  severity: number | null
  onSave: (symptoms: SymptomId[], severity: number | null, notes?: string) => void
  onCancel: () => void
}

export function SymptomTracker({
  selectedSymptoms: initialSymptoms,
  severity: initialSeverity,
  onSave,
  onCancel,
}: SymptomTrackerProps) {
  const [selected, setSelected] = useState<SymptomId[]>(initialSymptoms)
  const [severity, setSeverity] = useState<number | null>(initialSeverity)
  const [notes, setNotes] = useState('')

  const toggleSymptom = (id: SymptomId) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const physicalSymptoms = CYCLE_SYMPTOMS.filter((s) => s.category === 'physical')
  const emotionalSymptoms = CYCLE_SYMPTOMS.filter((s) => s.category === 'emotional')
  const otherSymptoms = CYCLE_SYMPTOMS.filter((s) => s.category === 'other')

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
      <div className="p-4 border-b border-neutral-200">
        <h3 className="font-semibold text-neutral-800">Log Symptoms</h3>
        <p className="text-sm text-neutral-500 mt-1">Track how you're feeling today</p>
      </div>

      <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
        {/* Physical Symptoms */}
        <div>
          <h4 className="text-sm font-medium text-neutral-600 mb-2">Physical</h4>
          <div className="flex flex-wrap gap-2">
            {physicalSymptoms.map((symptom) => (
              <button
                key={symptom.id}
                onClick={() => toggleSymptom(symptom.id)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  selected.includes(symptom.id)
                    ? 'bg-accent-500 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {symptom.label}
              </button>
            ))}
          </div>
        </div>

        {/* Emotional Symptoms */}
        <div>
          <h4 className="text-sm font-medium text-neutral-600 mb-2">Emotional</h4>
          <div className="flex flex-wrap gap-2">
            {emotionalSymptoms.map((symptom) => (
              <button
                key={symptom.id}
                onClick={() => toggleSymptom(symptom.id)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  selected.includes(symptom.id)
                    ? 'bg-accent-500 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {symptom.label}
              </button>
            ))}
          </div>
        </div>

        {/* Other */}
        <div>
          <h4 className="text-sm font-medium text-neutral-600 mb-2">Other</h4>
          <div className="flex flex-wrap gap-2">
            {otherSymptoms.map((symptom) => (
              <button
                key={symptom.id}
                onClick={() => toggleSymptom(symptom.id)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  selected.includes(symptom.id)
                    ? 'bg-accent-500 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {symptom.label}
              </button>
            ))}
          </div>
        </div>

        {/* Severity */}
        {selected.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-neutral-600 mb-2">Overall Severity</h4>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  onClick={() => setSeverity(level)}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                    severity === level
                      ? level <= 2
                        ? 'bg-green-500 text-white'
                        : level === 3
                        ? 'bg-yellow-500 text-white'
                        : 'bg-red-500 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
            <p className="text-xs text-neutral-500 mt-1">1 = mild, 5 = severe</p>
          </div>
        )}

        {/* Notes */}
        <div>
          <h4 className="text-sm font-medium text-neutral-600 mb-2">Notes (optional)</h4>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional notes..."
            className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-accent-500"
            rows={2}
          />
        </div>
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
          onClick={() => onSave(selected, severity, notes || undefined)}
          className="flex-1 py-2.5 px-4 bg-accent-500 text-white rounded-xl font-medium flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4" />
          Save
        </button>
      </div>
    </div>
  )
}
