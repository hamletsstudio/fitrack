import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { getDateString } from '../lib/utils'

interface WaterEntry {
  id: string
  user_id: string
  date: string
  amount_ml: number
  created_at: string
}

export function useWater(date: Date = new Date()) {
  const { user } = useAuth()
  const [entries, setEntries] = useState<WaterEntry[]>([])
  const [loading, setLoading] = useState(true)

  const dateString = getDateString(date)

  const fetchEntries = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('water_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', dateString)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching water entries:', error)
    } else {
      setEntries(data || [])
    }
    setLoading(false)
  }, [user, dateString])

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  async function addWater(amount_ml: number = 250) {
    if (!user) return { error: new Error('Not authenticated') }

    const { data, error } = await supabase
      .from('water_entries')
      .insert({ user_id: user.id, date: dateString, amount_ml })
      .select()
      .single()

    if (!error && data) {
      setEntries((prev) => [...prev, data])
    }

    return { data, error }
  }

  async function removeLastEntry() {
    if (entries.length === 0) return { error: new Error('No entries') }

    const lastEntry = entries[entries.length - 1]
    const { error } = await supabase
      .from('water_entries')
      .delete()
      .eq('id', lastEntry.id)

    if (!error) {
      setEntries((prev) => prev.slice(0, -1))
    }

    return { error }
  }

  const totalMl = entries.reduce((sum, e) => sum + e.amount_ml, 0)
  const glasses = Math.floor(totalMl / 250) // 250ml = 1 glass

  return {
    entries,
    loading,
    addWater,
    removeLastEntry,
    totalMl,
    glasses,
    refresh: fetchEntries,
  }
}
