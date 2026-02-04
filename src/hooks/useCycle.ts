import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { format, parseISO, differenceInDays } from 'date-fns'
import {
  calculateCycleInfo,
  getPhaseInsights,
  predictNextPeriod,
  predictOvulation,
  CyclePhaseInfo,
  PhaseInsights,
  SymptomId,
} from '../lib/cyclePhases'

export interface PeriodEntry {
  id: string
  user_id: string
  start_date: string
  end_date: string | null
  flow_intensity: 'light' | 'medium' | 'heavy' | 'spotting' | null
  notes: string | null
  created_at: string
}

export interface CycleSymptomEntry {
  id: string
  user_id: string
  date: string
  symptoms: SymptomId[]
  symptom_severity: number | null
  notes: string | null
}

export interface CycleSettings {
  avgCycleLength: number
  avgPeriodLength: number
}

export function useCycle() {
  const { user } = useAuth()
  const [periods, setPeriods] = useState<PeriodEntry[]>([])
  const [symptoms, setSymptoms] = useState<CycleSymptomEntry[]>([])
  const [settings, setSettings] = useState<CycleSettings>({
    avgCycleLength: 28,
    avgPeriodLength: 5,
  })
  const [loading, setLoading] = useState(true)
  const [currentPeriod, setCurrentPeriod] = useState<PeriodEntry | null>(null)

  // Fetch period entries
  const fetchPeriods = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('period_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('start_date', { ascending: false })
      .limit(12) // Last ~year of cycles

    if (error) {
      console.error('Error fetching periods:', error)
      return
    }

    setPeriods(data || [])

    // Check if there's an active period (no end date)
    const active = data?.find((p) => !p.end_date)
    setCurrentPeriod(active || null)

    // Calculate average cycle length from history
    if (data && data.length >= 2) {
      const cycleLengths: number[] = []
      const periodLengths: number[] = []

      for (let i = 0; i < data.length - 1; i++) {
        const cycleLen = differenceInDays(
          parseISO(data[i].start_date),
          parseISO(data[i + 1].start_date)
        )
        if (cycleLen > 20 && cycleLen < 45) {
          cycleLengths.push(cycleLen)
        }

        if (data[i].end_date) {
          const periodLen = differenceInDays(
            parseISO(data[i].end_date!),
            parseISO(data[i].start_date)
          ) + 1
          if (periodLen > 0 && periodLen < 10) {
            periodLengths.push(periodLen)
          }
        }
      }

      if (cycleLengths.length > 0) {
        const avgCycle = Math.round(
          cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length
        )
        const avgPeriod = periodLengths.length > 0
          ? Math.round(periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length)
          : 5

        setSettings({
          avgCycleLength: avgCycle,
          avgPeriodLength: avgPeriod,
        })
      }
    }
  }, [user])

  // Fetch symptoms for a date range
  const fetchSymptoms = useCallback(async (startDate: string, endDate: string) => {
    if (!user) return

    const { data, error } = await supabase
      .from('cycle_symptoms')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false })

    if (error) {
      console.error('Error fetching symptoms:', error)
      return
    }

    setSymptoms(data || [])
  }, [user])

  // Start a new period
  const startPeriod = async (
    date: Date = new Date(),
    flowIntensity?: 'light' | 'medium' | 'heavy' | 'spotting'
  ) => {
    if (!user) return

    // End any current period first
    if (currentPeriod) {
      await endPeriod(new Date(date.getTime() - 86400000)) // End day before
    }

    const { data, error } = await supabase
      .from('period_entries')
      .insert({
        user_id: user.id,
        start_date: format(date, 'yyyy-MM-dd'),
        flow_intensity: flowIntensity || 'medium',
      })
      .select()
      .single()

    if (error) {
      console.error('Error starting period:', error)
      return
    }

    setCurrentPeriod(data)
    await fetchPeriods()
  }

  // End current period
  const endPeriod = async (date: Date = new Date()) => {
    if (!user || !currentPeriod) return

    const { error } = await supabase
      .from('period_entries')
      .update({ end_date: format(date, 'yyyy-MM-dd') })
      .eq('id', currentPeriod.id)

    if (error) {
      console.error('Error ending period:', error)
      return
    }

    setCurrentPeriod(null)
    await fetchPeriods()
  }

  // Update period details
  const updatePeriod = async (
    id: string,
    updates: Partial<Pick<PeriodEntry, 'start_date' | 'end_date' | 'flow_intensity' | 'notes'>>
  ) => {
    if (!user) return

    const { error } = await supabase
      .from('period_entries')
      .update(updates)
      .eq('id', id)

    if (error) {
      console.error('Error updating period:', error)
      return
    }

    await fetchPeriods()
  }

  // Delete a period
  const deletePeriod = async (id: string) => {
    if (!user) return

    const { error } = await supabase
      .from('period_entries')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting period:', error)
      return
    }

    if (currentPeriod?.id === id) {
      setCurrentPeriod(null)
    }
    await fetchPeriods()
  }

  // Log symptoms for a date
  const logSymptoms = async (
    date: Date,
    symptomIds: SymptomId[],
    severity?: number,
    notes?: string
  ) => {
    if (!user) return

    const dateStr = format(date, 'yyyy-MM-dd')

    // Check if entry exists for this date
    const { data: existing } = await supabase
      .from('cycle_symptoms')
      .select('id')
      .eq('user_id', user.id)
      .eq('date', dateStr)
      .single()

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from('cycle_symptoms')
        .update({
          symptoms: symptomIds,
          symptom_severity: severity,
          notes,
        })
        .eq('id', existing.id)

      if (error) console.error('Error updating symptoms:', error)
    } else {
      // Insert new
      const { error } = await supabase
        .from('cycle_symptoms')
        .insert({
          user_id: user.id,
          date: dateStr,
          symptoms: symptomIds,
          symptom_severity: severity,
          notes,
        })

      if (error) console.error('Error logging symptoms:', error)
    }

    // Refresh symptoms
    const today = new Date()
    await fetchSymptoms(
      format(new Date(today.getTime() - 30 * 86400000), 'yyyy-MM-dd'),
      format(today, 'yyyy-MM-dd')
    )
  }

  // Get current cycle info
  const getCycleInfo = (): CyclePhaseInfo | null => {
    if (periods.length === 0) return null

    const lastPeriod = periods[0]
    return calculateCycleInfo(
      parseISO(lastPeriod.start_date),
      new Date(),
      settings.avgCycleLength,
      settings.avgPeriodLength
    )
  }

  // Get phase insights for current phase
  const getCurrentPhaseInsights = (): PhaseInsights | null => {
    const cycleInfo = getCycleInfo()
    if (!cycleInfo) return null

    return getPhaseInsights(cycleInfo.phase)
  }

  // Get predicted dates
  const getPredictions = () => {
    if (periods.length === 0) return null

    const lastPeriod = parseISO(periods[0].start_date)

    return {
      nextPeriod: predictNextPeriod(lastPeriod, settings.avgCycleLength),
      nextOvulation: predictOvulation(lastPeriod, settings.avgCycleLength),
    }
  }

  // Get symptoms for a specific date
  const getSymptomsForDate = (date: Date): CycleSymptomEntry | undefined => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return symptoms.find((s) => s.date === dateStr)
  }

  // Initial fetch
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      await fetchPeriods()
      const today = new Date()
      await fetchSymptoms(
        format(new Date(today.getTime() - 30 * 86400000), 'yyyy-MM-dd'),
        format(today, 'yyyy-MM-dd')
      )
      setLoading(false)
    }

    if (user) {
      load()
    }
  }, [user, fetchPeriods, fetchSymptoms])

  return {
    periods,
    symptoms,
    settings,
    loading,
    currentPeriod,
    startPeriod,
    endPeriod,
    updatePeriod,
    deletePeriod,
    logSymptoms,
    getCycleInfo,
    getCurrentPhaseInsights,
    getPredictions,
    getSymptomsForDate,
    refetch: fetchPeriods,
  }
}
