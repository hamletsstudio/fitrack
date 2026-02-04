import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { ExerciseEntry } from '../types'
import { getDateString } from '../lib/utils'

export function useExercise(date: Date = new Date()) {
  const { user } = useAuth()
  const [entries, setEntries] = useState<ExerciseEntry[]>([])
  const [loading, setLoading] = useState(true)

  const dateString = getDateString(date)

  const fetchEntries = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('exercise_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', dateString)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching exercise entries:', error)
    } else {
      setEntries(data || [])
    }
    setLoading(false)
  }, [user, dateString])

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  async function addEntry(entry: Omit<ExerciseEntry, 'id' | 'user_id' | 'created_at'>) {
    if (!user) return { error: new Error('Not authenticated') }

    const { data, error } = await supabase
      .from('exercise_entries')
      .insert({ ...entry, user_id: user.id })
      .select()
      .single()

    if (!error && data) {
      setEntries((prev) => [...prev, data])
    }

    return { data, error }
  }

  async function deleteEntry(id: string) {
    const { error } = await supabase.from('exercise_entries').delete().eq('id', id)

    if (!error) {
      setEntries((prev) => prev.filter((e) => e.id !== id))
    }

    return { error }
  }

  const totalMinutes = entries.reduce((sum, e) => sum + e.duration_minutes, 0)
  const totalCaloriesBurned = entries.reduce((sum, e) => sum + (e.calories_burned || 0), 0)

  return {
    entries,
    loading,
    addEntry,
    deleteEntry,
    totalMinutes,
    totalCaloriesBurned,
    refresh: fetchEntries,
  }
}

export function useExerciseHistory(days: number = 7) {
  const { user } = useAuth()
  const [entries, setEntries] = useState<ExerciseEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchHistory() {
      if (!user) return

      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)

      const { data, error } = await supabase
        .from('exercise_entries')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', getDateString(startDate))
        .order('date', { ascending: true })

      if (error) {
        console.error('Error fetching exercise history:', error)
      } else {
        setEntries(data || [])
      }
      setLoading(false)
    }

    fetchHistory()
  }, [user, days])

  return { entries, loading }
}
