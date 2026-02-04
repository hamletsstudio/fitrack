import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { MoodEntry } from '../types'
import { getDateString } from '../lib/utils'

export function useMood(date: Date = new Date()) {
  const { user } = useAuth()
  const [entry, setEntry] = useState<MoodEntry | null>(null)
  const [loading, setLoading] = useState(true)

  const dateString = getDateString(date)

  const fetchEntry = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', dateString)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching mood entry:', error)
    }
    setEntry(data)
    setLoading(false)
  }, [user, dateString])

  useEffect(() => {
    fetchEntry()
  }, [fetchEntry])

  async function saveEntry(mood: MoodEntry['mood'], notes?: string) {
    if (!user) return { error: new Error('Not authenticated') }

    if (entry) {
      // Update existing
      const { data, error } = await supabase
        .from('mood_entries')
        .update({ mood, notes })
        .eq('id', entry.id)
        .select()
        .single()

      if (!error && data) {
        setEntry(data)
      }

      return { data, error }
    }

    // Create new
    const { data, error } = await supabase
      .from('mood_entries')
      .insert({ user_id: user.id, date: dateString, mood, notes })
      .select()
      .single()

    if (!error && data) {
      setEntry(data)
    }

    return { data, error }
  }

  return {
    entry,
    loading,
    saveEntry,
    refresh: fetchEntry,
  }
}

export function useMoodHistory(days: number = 30) {
  const { user } = useAuth()
  const [entries, setEntries] = useState<MoodEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchHistory() {
      if (!user) return

      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)

      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', getDateString(startDate))
        .order('date', { ascending: true })

      if (error) {
        console.error('Error fetching mood history:', error)
      } else {
        setEntries(data || [])
      }
      setLoading(false)
    }

    fetchHistory()
  }, [user, days])

  const averageMood = entries.length
    ? entries.reduce((sum, e) => sum + e.mood, 0) / entries.length
    : null

  return { entries, loading, averageMood }
}
