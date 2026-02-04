import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { FoodEntry, CustomFood, MealType } from '../types'
import { getDateString } from '../lib/utils'

export function useFood(date: Date = new Date()) {
  const { user } = useAuth()
  const [entries, setEntries] = useState<FoodEntry[]>([])
  const [customFoods, setCustomFoods] = useState<CustomFood[]>([])
  const [recentFoods, setRecentFoods] = useState<FoodEntry[]>([])
  const [loading, setLoading] = useState(true)

  const dateString = getDateString(date)

  const fetchEntries = useCallback(async () => {
    if (!user) return

    setLoading(true)
    const { data, error } = await supabase
      .from('food_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', dateString)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching food entries:', error)
    } else {
      setEntries(data || [])
    }
    setLoading(false)
  }, [user, dateString])

  const fetchCustomFoods = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('custom_foods')
      .select('*')
      .eq('user_id', user.id)
      .order('name', { ascending: true })

    if (error) {
      console.error('Error fetching custom foods:', error)
    } else {
      setCustomFoods(data || [])
    }
  }, [user])

  const fetchRecentFoods = useCallback(async () => {
    if (!user) return

    // Get unique recent foods from the last 14 days
    const { data, error } = await supabase
      .from('food_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) {
      console.error('Error fetching recent foods:', error)
    } else {
      // Deduplicate by food name, keep most recent
      const seen = new Set<string>()
      const unique: FoodEntry[] = []
      for (const entry of data || []) {
        const key = entry.food_name.toLowerCase()
        if (!seen.has(key)) {
          seen.add(key)
          unique.push(entry)
          if (unique.length >= 20) break
        }
      }
      setRecentFoods(unique)
    }
  }, [user])

  useEffect(() => {
    fetchEntries()
    fetchCustomFoods()
    fetchRecentFoods()
  }, [fetchEntries, fetchCustomFoods, fetchRecentFoods])

  async function addEntry(entry: Omit<FoodEntry, 'id' | 'user_id' | 'created_at'>) {
    if (!user) return { error: new Error('Not authenticated') }

    const { data, error } = await supabase
      .from('food_entries')
      .insert({ ...entry, user_id: user.id })
      .select()
      .single()

    if (!error && data) {
      setEntries((prev) => [...prev, data])
      // Update recent foods
      fetchRecentFoods()
    }

    return { data, error }
  }

  async function updateEntry(id: string, entry: Partial<Omit<FoodEntry, 'id' | 'user_id' | 'created_at'>>) {
    if (!user) return { error: new Error('Not authenticated') }

    const { data, error } = await supabase
      .from('food_entries')
      .update(entry)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (!error && data) {
      setEntries((prev) => prev.map((e) => (e.id === id ? data : e)))
    }

    return { data, error }
  }

  async function deleteEntry(id: string) {
    const { error } = await supabase.from('food_entries').delete().eq('id', id)

    if (!error) {
      setEntries((prev) => prev.filter((e) => e.id !== id))
    }

    return { error }
  }

  async function addCustomFood(food: Omit<CustomFood, 'id' | 'user_id' | 'created_at'>) {
    if (!user) return { error: new Error('Not authenticated') }

    const { data, error } = await supabase
      .from('custom_foods')
      .insert({ ...food, user_id: user.id })
      .select()
      .single()

    if (!error && data) {
      setCustomFoods((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
    }

    return { data, error }
  }

  async function copyFromDate(sourceDate: string, mealType?: MealType) {
    if (!user) return { error: new Error('Not authenticated') }

    // Fetch entries from source date
    const query = supabase
      .from('food_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', sourceDate)

    if (mealType) {
      query.eq('meal_type', mealType)
    }

    const { data: sourceEntries, error: fetchError } = await query

    if (fetchError) return { error: fetchError }
    if (!sourceEntries || sourceEntries.length === 0) {
      return { error: new Error('No entries found on source date') }
    }

    // Copy entries to current date
    const newEntries = sourceEntries.map((entry) => ({
      user_id: user.id,
      date: dateString,
      meal_type: entry.meal_type,
      food_name: entry.food_name,
      calories: entry.calories,
      protein: entry.protein,
      carbs: entry.carbs,
      fat: entry.fat,
      serving_size: entry.serving_size,
      barcode: entry.barcode,
    }))

    const { data, error } = await supabase
      .from('food_entries')
      .insert(newEntries)
      .select()

    if (!error && data) {
      setEntries((prev) => [...prev, ...data])
    }

    return { data, error }
  }

  const totalCalories = entries.reduce((sum, e) => sum + e.calories, 0)
  const totalProtein = entries.reduce((sum, e) => sum + (e.protein || 0), 0)
  const totalCarbs = entries.reduce((sum, e) => sum + (e.carbs || 0), 0)
  const totalFat = entries.reduce((sum, e) => sum + (e.fat || 0), 0)

  const entriesByMeal = entries.reduce(
    (acc, entry) => {
      acc[entry.meal_type].push(entry)
      return acc
    },
    { breakfast: [], lunch: [], dinner: [], snack: [] } as Record<MealType, FoodEntry[]>
  )

  return {
    entries,
    customFoods,
    recentFoods,
    loading,
    addEntry,
    updateEntry,
    deleteEntry,
    addCustomFood,
    copyFromDate,
    totalCalories,
    totalProtein,
    totalCarbs,
    totalFat,
    entriesByMeal,
    refresh: fetchEntries,
  }
}
