import { useState, useEffect } from 'react'
import { Download, Calendar, Flame, Utensils, Dumbbell } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { format, subDays } from 'date-fns'
import { Header } from '../components/layout'
import { Card, CardHeader, Button } from '../components/ui'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { getDateString, formatDateShort } from '../lib/utils'

type Period = '7d' | '30d' | '90d'

interface DaySummary {
  date: string
  calories: number
  exercise_minutes: number
  calories_burned: number
  weight?: number
}

export function Stats() {
  const { user, profile } = useAuth()
  const [period, setPeriod] = useState<Period>('7d')
  const [data, setData] = useState<DaySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90

  useEffect(() => {
    async function fetchData() {
      if (!user) return

      setLoading(true)
      const startDate = getDateString(subDays(new Date(), days - 1))
      const endDate = getDateString(new Date())

      // Fetch food entries
      const { data: foodData } = await supabase
        .from('food_entries')
        .select('date, calories')
        .eq('user_id', user.id)
        .gte('date', startDate)
        .lte('date', endDate)

      // Fetch exercise entries
      const { data: exerciseData } = await supabase
        .from('exercise_entries')
        .select('date, duration_minutes, calories_burned')
        .eq('user_id', user.id)
        .gte('date', startDate)
        .lte('date', endDate)

      // Fetch weight entries
      const { data: weightData } = await supabase
        .from('weight_entries')
        .select('date, weight')
        .eq('user_id', user.id)
        .gte('date', startDate)
        .lte('date', endDate)

      // Build day-by-day summary
      const summaryMap = new Map<string, DaySummary>()

      // Initialize all days
      for (let i = 0; i < days; i++) {
        const date = getDateString(subDays(new Date(), days - 1 - i))
        summaryMap.set(date, {
          date,
          calories: 0,
          exercise_minutes: 0,
          calories_burned: 0,
        })
      }

      // Aggregate food
      for (const entry of foodData || []) {
        const day = summaryMap.get(entry.date)
        if (day) {
          day.calories += entry.calories
        }
      }

      // Aggregate exercise
      for (const entry of exerciseData || []) {
        const day = summaryMap.get(entry.date)
        if (day) {
          day.exercise_minutes += entry.duration_minutes
          day.calories_burned += entry.calories_burned || 0
        }
      }

      // Add weight (use latest for each day)
      for (const entry of weightData || []) {
        const day = summaryMap.get(entry.date)
        if (day) {
          day.weight = entry.weight
        }
      }

      setData(Array.from(summaryMap.values()))
      setLoading(false)
    }

    fetchData()
  }, [user, days])

  async function handleExport() {
    setExporting(true)

    // Fetch all data for export
    const { data: foodData } = await supabase
      .from('food_entries')
      .select('*')
      .eq('user_id', user?.id)
      .order('date', { ascending: false })

    const { data: exerciseData } = await supabase
      .from('exercise_entries')
      .select('*')
      .eq('user_id', user?.id)
      .order('date', { ascending: false })

    const { data: weightData } = await supabase
      .from('weight_entries')
      .select('*')
      .eq('user_id', user?.id)
      .order('date', { ascending: false })

    const { data: moodData } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', user?.id)
      .order('date', { ascending: false })

    const { data: medData } = await supabase
      .from('medication_entries')
      .select('*')
      .eq('user_id', user?.id)
      .order('date', { ascending: false })

    // Create CSV content
    let csv = 'Data Type,Date,Details\n'

    for (const entry of foodData || []) {
      csv += `Food,${entry.date},"${entry.food_name} - ${entry.calories} cal (${entry.meal_type})"\n`
    }

    for (const entry of exerciseData || []) {
      csv += `Exercise,${entry.date},"${entry.exercise_type} - ${entry.duration_minutes} min${entry.calories_burned ? ` (${entry.calories_burned} cal)` : ''}"\n`
    }

    for (const entry of weightData || []) {
      csv += `Weight,${entry.date},"${entry.weight} ${entry.unit}"\n`
    }

    for (const entry of moodData || []) {
      csv += `Mood,${entry.date},"${entry.mood}/5${entry.notes ? ` - ${entry.notes}` : ''}"\n`
    }

    for (const entry of medData || []) {
      csv += `Medication,${entry.date},"${entry.dosage}${entry.unit} - ${entry.injection_site}"\n`
    }

    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `health-tracker-export-${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)

    setExporting(false)
  }

  // Calculate averages
  const avgCalories = data.length
    ? Math.round(data.reduce((sum, d) => sum + d.calories, 0) / data.length)
    : 0
  const avgExercise = data.length
    ? Math.round(data.reduce((sum, d) => sum + d.exercise_minutes, 0) / data.length)
    : 0
  const daysWithExercise = data.filter((d) => d.exercise_minutes > 0).length
  const totalCaloriesBurned = data.reduce((sum, d) => sum + d.calories_burned, 0)

  const targetCalories = profile?.target_calories || 2000

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Stats" />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Stats" />

      <div className="p-4 space-y-4">
        {/* Period Selector */}
        <div className="flex gap-2 bg-white rounded-xl p-1 shadow-soft">
          {(['7d', '30d', '90d'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                period === p
                  ? 'bg-accent-500 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {p === '7d' ? '7 Days' : p === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Utensils size={16} className="text-accent-500" />
              <span className="text-sm text-neutral-500">Avg Calories</span>
            </div>
            <p className="text-2xl font-semibold text-neutral-800">{avgCalories}</p>
            <p className="text-xs text-neutral-400 mt-1">
              Goal: {targetCalories}
            </p>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Dumbbell size={16} className="text-accent-500" />
              <span className="text-sm text-neutral-500">Avg Exercise</span>
            </div>
            <p className="text-2xl font-semibold text-neutral-800">{avgExercise} min</p>
            <p className="text-xs text-neutral-400 mt-1">
              {daysWithExercise} of {days} days
            </p>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Flame size={16} className="text-amber-500" />
              <span className="text-sm text-neutral-500">Calories Burned</span>
            </div>
            <p className="text-2xl font-semibold text-neutral-800">{totalCaloriesBurned}</p>
            <p className="text-xs text-neutral-400 mt-1">
              Total for period
            </p>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} className="text-accent-500" />
              <span className="text-sm text-neutral-500">Active Days</span>
            </div>
            <p className="text-2xl font-semibold text-neutral-800">
              {Math.round((daysWithExercise / days) * 100)}%
            </p>
            <p className="text-xs text-neutral-400 mt-1">
              Exercise frequency
            </p>
          </Card>
        </div>

        {/* Calories Chart */}
        <Card>
          <CardHeader title="Daily Calories" subtitle={`Last ${days} days`} />
          <div className="h-48 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) => formatDateShort(date)}
                  tick={{ fontSize: 10, fill: '#a3a3a3' }}
                  axisLine={false}
                  tickLine={false}
                  interval={period === '7d' ? 0 : period === '30d' ? 6 : 14}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#a3a3a3' }}
                  axisLine={false}
                  tickLine={false}
                  width={35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                  formatter={(value: number) => [`${value} cal`, 'Calories']}
                  labelFormatter={(date) => formatDateShort(date)}
                />
                <Bar
                  dataKey="calories"
                  fill="#3d8068"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Exercise Chart */}
        <Card>
          <CardHeader title="Exercise Minutes" subtitle={`Last ${days} days`} />
          <div className="h-48 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) => formatDateShort(date)}
                  tick={{ fontSize: 10, fill: '#a3a3a3' }}
                  axisLine={false}
                  tickLine={false}
                  interval={period === '7d' ? 0 : period === '30d' ? 6 : 14}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#a3a3a3' }}
                  axisLine={false}
                  tickLine={false}
                  width={35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                  formatter={(value: number) => [`${value} min`, 'Exercise']}
                  labelFormatter={(date) => formatDateShort(date)}
                />
                <Bar
                  dataKey="exercise_minutes"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Export Button */}
        <Button
          variant="secondary"
          onClick={handleExport}
          loading={exporting}
          className="w-full"
        >
          <Download size={18} className="mr-2" />
          Export all data to CSV
        </Button>
      </div>
    </div>
  )
}
