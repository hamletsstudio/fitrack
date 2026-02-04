import { useNavigate } from 'react-router-dom'
import { Utensils, Dumbbell, Scale, Smile, Syringe, ChevronRight, Bell, Droplets, Flame, BarChart3, Plus, Minus, Moon, Sparkles } from 'lucide-react'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { Header } from '../components/layout'
import { Card, ProgressRing } from '../components/ui'
import { useFood, useExercise, useWeight, useMood, useMedication, useWater, useStreaks, useCycle } from '../hooks'
import { useAuth } from '../contexts/AuthContext'
import { calculateProgress, getGreeting } from '../lib/utils'
import { MOOD_OPTIONS } from '../types'

export function Dashboard() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { totalCalories, loading: foodLoading } = useFood()
  const { totalMinutes, totalCaloriesBurned, loading: exerciseLoading } = useExercise()
  const { latestWeight, weightChange, loading: weightLoading } = useWeight()
  const { entry: moodEntry, loading: moodLoading } = useMood()
  const { nextInjectionDate, daysUntilNext, latestEntry: lastInjection, loading: medLoading } =
    useMedication()
  const { totalMl, glasses, addWater, removeLastEntry, loading: waterLoading } = useWater()
  const { currentStreak, longestStreak, loading: streaksLoading } = useStreaks()
  const { getCycleInfo, getCurrentPhaseInsights, currentPeriod, loading: cycleLoading } = useCycle()

  const loading = foodLoading || exerciseLoading || weightLoading || moodLoading || medLoading || waterLoading || streaksLoading || cycleLoading

  const cycleInfo = getCycleInfo()
  const phaseInsights = getCurrentPhaseInsights()

  const targetCalories = profile?.target_calories || 2000
  const calorieProgress = calculateProgress(totalCalories, targetCalories)
  const netCalories = totalCalories - totalCaloriesBurned
  const waterGoal = 2500 // ml
  const waterProgress = calculateProgress(totalMl, waterGoal)

  function getInjectionStatus() {
    if (!nextInjectionDate || daysUntilNext === null) return null

    if (isPast(nextInjectionDate) && !isToday(nextInjectionDate)) {
      return { label: 'Overdue', color: 'text-red-500', urgent: true }
    }
    if (isToday(nextInjectionDate)) {
      return { label: 'Due today', color: 'text-amber-600', urgent: true }
    }
    if (isTomorrow(nextInjectionDate)) {
      return { label: 'Tomorrow', color: 'text-accent-600', urgent: false }
    }
    return { label: `In ${daysUntilNext} days`, color: 'text-neutral-500', urgent: false }
  }

  const injectionStatus = getInjectionStatus()
  const moodEmoji = moodEntry
    ? MOOD_OPTIONS.find((o) => o.value === moodEntry.mood)?.emoji
    : null

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Health Tracker" showProfile />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title={getGreeting()} showProfile />

      <div className="p-4 space-y-4">
        {/* Streak Banner */}
        {currentStreak > 0 && (
          <Card className="flex items-center gap-3 bg-gradient-to-r from-accent-50 to-accent-100 border border-accent-200">
            <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center">
              <Flame size={20} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-accent-800">{currentStreak} day streak!</p>
              <p className="text-sm text-accent-600">
                {longestStreak > currentStreak
                  ? `Best: ${longestStreak} days`
                  : "That's your best!"}
              </p>
            </div>
          </Card>
        )}

        {/* Injection Alert */}
        {injectionStatus?.urgent && (
          <Card
            className="flex items-center gap-3 bg-amber-50 border border-amber-200 cursor-pointer"
            onClick={() => navigate('/medication')}
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <Bell size={20} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-amber-800">Injection {injectionStatus.label.toLowerCase()}</p>
              <p className="text-sm text-amber-600">
                {nextInjectionDate && format(nextInjectionDate, 'EEEE, MMM d')}
              </p>
            </div>
            <ChevronRight size={20} className="text-amber-400" />
          </Card>
        )}

        {/* Calories Summary */}
        <Card
          className="cursor-pointer hover:shadow-soft-lg transition-shadow"
          onClick={() => navigate('/food')}
        >
          <div className="flex items-center gap-4">
            <ProgressRing progress={calorieProgress} size={80} strokeWidth={6}>
              <div className="text-center">
                <p className="text-lg font-semibold text-neutral-800">{totalCalories}</p>
                <p className="text-[10px] text-neutral-500">cal</p>
              </div>
            </ProgressRing>

            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-neutral-600">Food</span>
                <span className="text-sm font-medium text-neutral-800">{totalCalories} cal</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-neutral-600">Exercise</span>
                <span className="text-sm font-medium text-accent-600">
                  -{totalCaloriesBurned} cal
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                <span className="text-sm font-medium text-neutral-600">Net</span>
                <span className="text-sm font-semibold text-neutral-800">{netCalories} cal</span>
              </div>
            </div>

            <ChevronRight size={20} className="text-neutral-300" />
          </div>
        </Card>

        {/* Water Tracking */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Droplets size={18} className="text-blue-500" />
              <span className="font-medium text-neutral-800">Water</span>
            </div>
            <span className="text-sm text-neutral-500">{totalMl} / {waterGoal} ml</span>
          </div>

          <div className="h-2 bg-neutral-100 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(waterProgress, 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className={`w-5 h-7 rounded-sm ${
                    i < glasses ? 'bg-blue-500' : 'bg-neutral-100'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  removeLastEntry()
                }}
                className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-500 hover:bg-neutral-200 transition-colors"
              >
                <Minus size={16} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  addWater(250)
                }}
                className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white hover:bg-blue-600 transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </Card>

        {/* Cycle Summary */}
        {cycleInfo && phaseInsights && (
          <Card
            className="cursor-pointer hover:shadow-soft-lg transition-shadow"
            onClick={() => navigate('/cycle')}
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                cycleInfo.phase === 'menstrual' ? 'bg-rose-100' :
                cycleInfo.phase === 'follicular' ? 'bg-amber-100' :
                cycleInfo.phase === 'ovulation' ? 'bg-pink-100' : 'bg-purple-100'
              }`}>
                {cycleInfo.phase === 'ovulation' ? (
                  <Sparkles size={22} className="text-pink-600" />
                ) : (
                  <Moon size={22} className={
                    cycleInfo.phase === 'menstrual' ? 'text-rose-600' :
                    cycleInfo.phase === 'follicular' ? 'text-amber-600' : 'text-purple-600'
                  } />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-neutral-800">{phaseInsights.title}</p>
                  {currentPeriod && (
                    <span className="px-2 py-0.5 bg-rose-100 text-rose-600 rounded-full text-xs font-medium">
                      On period
                    </span>
                  )}
                </div>
                <p className="text-sm text-neutral-500">
                  Day {cycleInfo.dayOfCycle}
                  {cycleInfo.daysUntilNextPeriod && cycleInfo.daysUntilNextPeriod > 0 && (
                    <span> • {cycleInfo.daysUntilNextPeriod} days to period</span>
                  )}
                </p>
                {cycleInfo.fertileWindow && (
                  <p className="text-xs text-pink-600 font-medium mt-1">
                    Fertile window
                  </p>
                )}
              </div>
              <ChevronRight size={20} className="text-neutral-300" />
            </div>
          </Card>
        )}

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Exercise */}
          <Card
            className="cursor-pointer hover:shadow-soft-lg transition-shadow"
            onClick={() => navigate('/exercise')}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-100 flex items-center justify-center">
                <Dumbbell size={20} className="text-accent-600" />
              </div>
              <div>
                <p className="text-lg font-semibold text-neutral-800">{totalMinutes}</p>
                <p className="text-xs text-neutral-500">min today</p>
              </div>
            </div>
          </Card>

          {/* Weight */}
          <Card
            className="cursor-pointer hover:shadow-soft-lg transition-shadow"
            onClick={() => navigate('/weight')}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Scale size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-lg font-semibold text-neutral-800">
                  {latestWeight ? latestWeight.weight : '—'}
                </p>
                <p className="text-xs text-neutral-500">
                  {weightChange !== null ? (
                    <span className={weightChange < 0 ? 'text-accent-500' : 'text-neutral-500'}>
                      {weightChange > 0 ? '+' : ''}
                      {weightChange.toFixed(1)} lbs
                    </span>
                  ) : (
                    'lbs'
                  )}
                </p>
              </div>
            </div>
          </Card>

          {/* Mood */}
          <Card
            className="cursor-pointer hover:shadow-soft-lg transition-shadow"
            onClick={() => navigate('/mood')}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                {moodEmoji ? (
                  <span className="text-xl">{moodEmoji}</span>
                ) : (
                  <Smile size={20} className="text-amber-600" />
                )}
              </div>
              <div>
                <p className="text-lg font-semibold text-neutral-800">
                  {moodEntry
                    ? MOOD_OPTIONS.find((o) => o.value === moodEntry.mood)?.label
                    : 'Log mood'}
                </p>
                <p className="text-xs text-neutral-500">today</p>
              </div>
            </div>
          </Card>

          {/* Medication */}
          <Card
            className="cursor-pointer hover:shadow-soft-lg transition-shadow"
            onClick={() => navigate('/medication')}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Syringe size={20} className="text-purple-600" />
              </div>
              <div>
                <p className={`text-sm font-semibold ${injectionStatus?.color || 'text-neutral-800'}`}>
                  {injectionStatus?.label || 'No data'}
                </p>
                <p className="text-xs text-neutral-500">
                  {lastInjection ? `${lastInjection.dosage}mg last` : 'next injection'}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Stats Link */}
        <Card
          className="cursor-pointer hover:shadow-soft-lg transition-shadow"
          onClick={() => navigate('/stats')}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center">
              <BarChart3 size={20} className="text-neutral-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-neutral-800">View Stats & Export</p>
              <p className="text-sm text-neutral-500">Weekly summaries, trends, and data export</p>
            </div>
            <ChevronRight size={20} className="text-neutral-300" />
          </div>
        </Card>

        {/* Quick Actions */}
        <Card padding="none">
          <div className="divide-y divide-neutral-50">
            <QuickAction
              icon={<Utensils size={18} />}
              label="Log food"
              onClick={() => navigate('/food')}
            />
            <QuickAction
              icon={<Dumbbell size={18} />}
              label="Log exercise"
              onClick={() => navigate('/exercise')}
            />
            <QuickAction
              icon={<Scale size={18} />}
              label="Log weight"
              onClick={() => navigate('/weight')}
            />
            <QuickAction
              icon={<Smile size={18} />}
              label="Log mood"
              onClick={() => navigate('/mood')}
            />
          </div>
        </Card>
      </div>
    </div>
  )
}

function QuickAction({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 w-full p-4 hover:bg-neutral-50 transition-colors"
    >
      <div className="text-neutral-400">{icon}</div>
      <span className="text-sm font-medium text-neutral-700">{label}</span>
      <ChevronRight size={16} className="text-neutral-300 ml-auto" />
    </button>
  )
}
