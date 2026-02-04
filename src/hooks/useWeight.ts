import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { WeightEntry } from '../types'

export function useWeight() {
  const { user } = useAuth()
  const [entries, setEntries] = useState<WeightEntry[]>([])
  const [loading, setLoading] = useState(true)

  const fetchEntries = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('weight_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(90) // Last 90 entries

    if (error) {
      console.error('Error fetching weight entries:', error)
    } else {
      setEntries(data || [])
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  async function addEntry(entry: Omit<WeightEntry, 'id' | 'user_id' | 'created_at'>) {
    if (!user) return { error: new Error('Not authenticated') }

    // Check if entry exists for this date
    const existing = entries.find((e) => e.date === entry.date)

    if (existing) {
      // Update existing entry
      const { data, error } = await supabase
        .from('weight_entries')
        .update({ weight: entry.weight, unit: entry.unit, notes: entry.notes })
        .eq('id', existing.id)
        .select()
        .single()

      if (!error && data) {
        setEntries((prev) =>
          prev.map((e) => (e.id === existing.id ? data : e))
        )
      }

      return { data, error }
    }

    const { data, error } = await supabase
      .from('weight_entries')
      .insert({ ...entry, user_id: user.id })
      .select()
      .single()

    if (!error && data) {
      setEntries((prev) => [data, ...prev].sort((a, b) => b.date.localeCompare(a.date)))
    }

    return { data, error }
  }

  async function deleteEntry(id: string) {
    const { error } = await supabase.from('weight_entries').delete().eq('id', id)

    if (!error) {
      setEntries((prev) => prev.filter((e) => e.id !== id))
    }

    return { error }
  }

  const latestWeight = entries[0]
  const previousWeight = entries[1]
  const weightChange = latestWeight && previousWeight
    ? latestWeight.weight - previousWeight.weight
    : null

  // For chart - reverse to show oldest to newest
  const chartData = [...entries].reverse().map((e) => ({
    date: e.date,
    weight: e.weight,
  }))

  return {
    entries,
    loading,
    addEntry,
    deleteEntry,
    latestWeight,
    weightChange,
    chartData,
    refresh: fetchEntries,
  }
}
