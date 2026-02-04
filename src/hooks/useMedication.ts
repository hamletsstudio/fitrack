import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { MedicationEntry } from '../types'
import { getNextInjectionDate, getDaysUntil } from '../lib/utils'

export function useMedication() {
  const { user } = useAuth()
  const [entries, setEntries] = useState<MedicationEntry[]>([])
  const [loading, setLoading] = useState(true)

  const fetchEntries = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('medication_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(52) // ~1 year of weekly injections

    if (error) {
      console.error('Error fetching medication entries:', error)
    } else {
      setEntries(data || [])
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  async function addEntry(entry: Omit<MedicationEntry, 'id' | 'user_id' | 'created_at'>) {
    if (!user) return { error: new Error('Not authenticated') }

    const { data, error } = await supabase
      .from('medication_entries')
      .insert({ ...entry, user_id: user.id })
      .select()
      .single()

    if (!error && data) {
      setEntries((prev) => [data, ...prev])
    }

    return { data, error }
  }

  async function deleteEntry(id: string) {
    const { error } = await supabase.from('medication_entries').delete().eq('id', id)

    if (!error) {
      setEntries((prev) => prev.filter((e) => e.id !== id))
    }

    return { error }
  }

  const latestEntry = entries[0]
  const nextInjectionDate = latestEntry
    ? getNextInjectionDate(latestEntry.date, 7)
    : null
  const daysUntilNext = nextInjectionDate ? getDaysUntil(nextInjectionDate) : null

  // Get last used injection sites for rotation suggestion
  const recentSites = entries.slice(0, 5).map((e) => e.injection_site)
  const suggestedSite = getSuggestedSite(recentSites)

  // Chart data for dosage history
  const chartData = [...entries].reverse().map((e) => ({
    date: e.date,
    dosage: e.dosage,
  }))

  return {
    entries,
    loading,
    addEntry,
    deleteEntry,
    latestEntry,
    nextInjectionDate,
    daysUntilNext,
    suggestedSite,
    chartData,
    refresh: fetchEntries,
  }
}

function getSuggestedSite(recentSites: MedicationEntry['injection_site'][]): MedicationEntry['injection_site'] {
  const allSites: MedicationEntry['injection_site'][] = [
    'abdomen',
    'thigh_left',
    'thigh_right',
    'arm_left',
    'arm_right',
  ]

  // Find a site that hasn't been used recently
  for (const site of allSites) {
    if (!recentSites.includes(site)) {
      return site
    }
  }

  // If all sites used recently, suggest the one used longest ago
  const lastSite = recentSites[recentSites.length - 1]
  const currentIndex = allSites.indexOf(lastSite || 'abdomen')
  return allSites[(currentIndex + 1) % allSites.length]
}
