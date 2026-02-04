import { useState } from 'react'
import { Button, Input, Select } from '../ui'
import { INJECTION_SITES } from '../../types'
import type { MedicationEntry } from '../../types'

interface InjectionFormProps {
  onSubmit: (injection: {
    dosage: number
    unit: string
    injection_site: MedicationEntry['injection_site']
    notes?: string
  }) => Promise<void>
  onCancel: () => void
  suggestedSite?: MedicationEntry['injection_site']
  lastDosage?: number
}

export function InjectionForm({
  onSubmit,
  onCancel,
  suggestedSite,
  lastDosage,
}: InjectionFormProps) {
  const [dosage, setDosage] = useState(lastDosage?.toString() || '')
  const [site, setSite] = useState<MedicationEntry['injection_site']>(
    suggestedSite || 'abdomen'
  )
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    await onSubmit({
      dosage: parseFloat(dosage) || 0,
      unit: 'mg',
      injection_site: site,
      notes: notes || undefined,
    })

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Dosage (mg)"
        type="number"
        step="0.25"
        value={dosage}
        onChange={(e) => setDosage(e.target.value)}
        placeholder="e.g., 0.25, 0.5, 1.0"
        required
      />

      <div>
        <Select
          label="Injection site"
          value={site}
          onChange={(e) => setSite(e.target.value as MedicationEntry['injection_site'])}
          options={INJECTION_SITES.map((s) => ({ value: s.value, label: s.label }))}
        />
        {suggestedSite && site !== suggestedSite && (
          <p className="text-xs text-amber-600 mt-1.5">
            Suggested: {INJECTION_SITES.find((s) => s.value === suggestedSite)?.label} (for rotation)
          </p>
        )}
      </div>

      <Input
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Any notes about this injection"
      />

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" loading={loading} className="flex-1">
          Log injection
        </Button>
      </div>
    </form>
  )
}
