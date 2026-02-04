import {
  Moon,
  Sun,
  Sparkles,
  CloudMoon,
  Dumbbell,
  Salad,
  Heart,
  AlertCircle,
} from 'lucide-react'
import { PhaseInsights, CyclePhase } from '../../lib/cyclePhases'

interface CycleInsightsProps {
  insights: PhaseInsights
  dayOfCycle: number
  daysUntilNextPeriod: number | null
}

const phaseIcons: Record<CyclePhase, typeof Moon> = {
  menstrual: Moon,
  follicular: Sun,
  ovulation: Sparkles,
  luteal: CloudMoon,
}

const phaseColors: Record<CyclePhase, string> = {
  menstrual: 'bg-rose-100 text-rose-700 border-rose-200',
  follicular: 'bg-amber-100 text-amber-700 border-amber-200',
  ovulation: 'bg-pink-100 text-pink-700 border-pink-200',
  luteal: 'bg-purple-100 text-purple-700 border-purple-200',
}

const energyColors: Record<string, string> = {
  low: 'bg-neutral-200',
  rising: 'bg-amber-400',
  high: 'bg-green-400',
  declining: 'bg-purple-400',
}

export function CycleInsights({ insights, dayOfCycle, daysUntilNextPeriod }: CycleInsightsProps) {
  const PhaseIcon = phaseIcons[insights.phase]

  return (
    <div className="space-y-4">
      {/* Phase Header */}
      <div className={`rounded-2xl border p-4 ${phaseColors[insights.phase]}`}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-white/50">
            <PhaseIcon className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">{insights.title}</h3>
            <p className="text-sm opacity-80">Day {dayOfCycle} of your cycle</p>
          </div>
          {daysUntilNextPeriod && daysUntilNextPeriod > 0 && (
            <div className="text-right">
              <p className="text-2xl font-bold">{daysUntilNextPeriod}</p>
              <p className="text-xs opacity-80">days to period</p>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="bg-white rounded-xl border border-neutral-200 p-4">
        <p className="text-neutral-600 text-sm leading-relaxed">{insights.description}</p>

        {/* Energy Level */}
        <div className="mt-4">
          <p className="text-xs text-neutral-500 mb-2">Energy Level</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${energyColors[insights.energyLevel]}`}
                style={{
                  width:
                    insights.energyLevel === 'low'
                      ? '25%'
                      : insights.energyLevel === 'rising'
                      ? '50%'
                      : insights.energyLevel === 'high'
                      ? '100%'
                      : '60%',
                }}
              />
            </div>
            <span className="text-xs text-neutral-500 capitalize w-16">
              {insights.energyLevel}
            </span>
          </div>
        </div>
      </div>

      {/* Tips Cards */}
      <div className="space-y-3">
        {/* Exercise */}
        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-green-100">
              <Dumbbell className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h4 className="font-medium text-neutral-800 text-sm">Exercise</h4>
              <p className="text-neutral-600 text-sm mt-1">{insights.exerciseTips}</p>
            </div>
          </div>
        </div>

        {/* Nutrition */}
        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-orange-100">
              <Salad className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <h4 className="font-medium text-neutral-800 text-sm">Nutrition</h4>
              <p className="text-neutral-600 text-sm mt-1">{insights.nutritionTips}</p>
            </div>
          </div>
        </div>

        {/* Self Care */}
        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-pink-100">
              <Heart className="w-4 h-4 text-pink-600" />
            </div>
            <div>
              <h4 className="font-medium text-neutral-800 text-sm">Self Care</h4>
              <p className="text-neutral-600 text-sm mt-1">{insights.selfCareTips}</p>
            </div>
          </div>
        </div>

        {/* Common Symptoms */}
        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-neutral-100">
              <AlertCircle className="w-4 h-4 text-neutral-600" />
            </div>
            <div>
              <h4 className="font-medium text-neutral-800 text-sm">Common This Phase</h4>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {insights.commonSymptoms.map((symptom) => (
                  <span
                    key={symptom}
                    className="px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-full text-xs"
                  >
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
