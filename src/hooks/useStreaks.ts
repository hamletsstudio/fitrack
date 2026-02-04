import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { getDateString } from '../lib/utils'
import { subDays, differenceInDays, parseISO } from 'date-fns'

interface StreakData {
  currentStreak: number
  longestStreak: number
  totalDaysLogged: number
  lastLoggedDate: string | null
}

export function useStreaks() {
  const { user } = useAuth()
  const [data, setData] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    totalDaysLogged: 0,
    lastLoggedDate: null,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStreaks() {
      if (!user) return

      // Get all unique dates where user logged food
      const { data: foodDates } = await supabase
        .from('food_entries')
        .select('date')
        .eq('user_id', user.id)
        .order('date', { ascending: false })

      if (!foodDates || foodDates.length === 0) {
        setData({
          currentStreak: 0,
          longestStreak: 0,
          totalDaysLogged: 0,
          lastLoggedDate: null,
        })
        setLoading(false)
        return
      }

      // Get unique dates
      const uniqueDates = [...new Set(foodDates.map((d) => d.date))].sort().reverse()
      const totalDaysLogged = uniqueDates.length
      const lastLoggedDate = uniqueDates[0]

      // Calculate current streak
      let currentStreak = 0
      const today = getDateString(new Date())
      const yesterday = getDateString(subDays(new Date(), 1))

      // Check if logged today or yesterday (streak is still active)
      if (lastLoggedDate === today || lastLoggedDate === yesterday) {
        currentStreak = 1
        let checkDate = lastLoggedDate === today ? yesterday : getDateString(subDays(parseISO(lastLoggedDate), 1))

        for (let i = 1; i < uniqueDates.length; i++) {
          if (uniqueDates[i] === checkDate) {
            currentStreak++
            checkDate = getDateString(subDays(parseISO(checkDate), 1))
          } else {
            break
          }
        }
      }

      // Calculate longest streak
      let longestStreak = 1
      let tempStreak = 1

      for (let i = 0; i < uniqueDates.length - 1; i++) {
        const current = parseISO(uniqueDates[i])
        const next = parseISO(uniqueDates[i + 1])
        const diff = differenceInDays(current, next)

        if (diff === 1) {
          tempStreak++
          longestStreak = Math.max(longestStreak, tempStreak)
        } else {
          tempStreak = 1
        }
      }

      setData({
        currentStreak,
        longestStreak,
        totalDaysLogged,
        lastLoggedDate,
      })
      setLoading(false)
    }

    fetchStreaks()
  }, [user])

  return { ...data, loading }
}
