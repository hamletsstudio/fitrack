import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import {
  Droplet,
  Plus,
  Calendar,
  Moon,
  Sun,
  Sparkles,
  CloudMoon,
  History,
  ChevronRight,
  AlertCircle,
} from 'lucide-react'
import { Header } from '../components/layout'
import { useCycle } from '../hooks/useCycle'
import { CycleInsights, SymptomTracker, PeriodLogger } from '../components/cycle'
import { CYCLE_SYMPTOMS, CyclePhase, SymptomId } from '../lib/cyclePhases'

const phaseIcons: Record<CyclePhase, typeof Moon> = {
  menstrual: Moon,
  follicular: Sun,
  ovulation: Sparkles,
  luteal: CloudMoon,
}

export function Cycle() {
  const {
    periods,
    currentPeriod,
    loading,
    startPeriod,
    endPeriod,
    logSymptoms,
    getCycleInfo,
    getCurrentPhaseInsights,
    getPredictions,
    getSymptomsForDate,
  } = useCycle()

  const [showPeriodLogger, setShowPeriodLogger] = useState(false)
  const [showSymptomTracker, setShowSymptomTracker] = useState(false)
  const [activeTab, setActiveTab] = useState<'today' | 'history'>('today')

  const cycleInfo = getCycleInfo()
  const phaseInsights = getCurrentPhaseInsights()
  const predictions = getPredictions()
  const todaySymptoms = getSymptomsForDate(new Date())

  const handleStartPeriod = async (date: Date, flow: 'light' | 'medium' | 'heavy' | 'spotting') => {
    await startPeriod(date, flow)
    setShowPeriodLogger(false)
  }

  const handleEndPeriod = async (date: Date) => {
    await endPeriod(date)
    setShowPeriodLogger(false)
  }

  const handleSaveSymptoms = async (symptoms: SymptomId[], severity: number | null, notes?: string) => {
    await logSymptoms(new Date(), symptoms, severity || undefined, notes)
    setShowSymptomTracker(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Cycle" />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Cycle" />

      <div className="p-4 space-y-4">
        {/* Period Button */}
        <div className="flex justify-end">
          <button
            onClick={() => setShowPeriodLogger(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium ${
              currentPeriod
                ? 'bg-rose-100 text-rose-700'
                : 'bg-rose-500 text-white'
            }`}
          >
            <Droplet className="w-4 h-4" />
            {currentPeriod ? 'On Period' : 'Log Period'}
          </button>
        </div>

        {/* No Data State */}
        {periods.length === 0 && (
          <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-6 text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-rose-500" />
            </div>
            <h2 className="text-lg font-semibold text-neutral-800 mb-2">
              Start Tracking Your Cycle
            </h2>
            <p className="text-neutral-600 mb-4">
              Log your period to get personalized insights, predictions, and health tips based on your cycle phase.
            </p>
            <button
              onClick={() => setShowPeriodLogger(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-rose-500 text-white rounded-xl font-medium"
            >
              <Plus className="w-5 h-5" />
              Log Your First Period
            </button>
          </div>
        )}

        {/* Tabs */}
        {periods.length > 0 && (
          <div className="flex gap-2 bg-neutral-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('today')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                activeTab === 'today'
                  ? 'bg-white text-neutral-800 shadow-sm'
                  : 'text-neutral-600'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-white text-neutral-800 shadow-sm'
                  : 'text-neutral-600'
              }`}
            >
              History
            </button>
          </div>
        )}

        {/* Today Tab */}
        {activeTab === 'today' && periods.length > 0 && (
          <div className="space-y-4">
            {/* Predictions Card */}
            {predictions && cycleInfo && (
              <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                <h3 className="font-medium text-neutral-800 mb-3">Predictions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-rose-50 rounded-xl p-3">
                    <p className="text-xs text-rose-600 mb-1">Next Period</p>
                    <p className="font-semibold text-neutral-800">
                      {format(predictions.nextPeriod, 'MMM d')}
                    </p>
                    {cycleInfo.daysUntilNextPeriod && (
                      <p className="text-xs text-neutral-500">
                        in {cycleInfo.daysUntilNextPeriod} days
                      </p>
                    )}
                  </div>
                  <div className="bg-pink-50 rounded-xl p-3">
                    <p className="text-xs text-pink-600 mb-1">Ovulation</p>
                    <p className="font-semibold text-neutral-800">
                      {cycleInfo.daysUntilOvulation && cycleInfo.daysUntilOvulation > 0
                        ? format(predictions.nextOvulation, 'MMM d')
                        : 'Passed'}
                    </p>
                    {cycleInfo.daysUntilOvulation && cycleInfo.daysUntilOvulation > 0 && (
                      <p className="text-xs text-neutral-500">
                        in {cycleInfo.daysUntilOvulation} days
                      </p>
                    )}
                  </div>
                </div>

                {/* Fertile Window Alert */}
                {cycleInfo.fertileWindow && (
                  <div className="mt-3 p-3 bg-pink-100 rounded-xl flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pink-600" />
                    <span className="text-sm text-pink-700 font-medium">
                      You're in your fertile window
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Log Symptoms Button */}
            <button
              onClick={() => setShowSymptomTracker(true)}
              className="w-full bg-white rounded-2xl border border-neutral-200 p-4 flex items-center justify-between hover:bg-neutral-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-100">
                  <AlertCircle className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-neutral-800">Log Symptoms</p>
                  {todaySymptoms ? (
                    <p className="text-sm text-neutral-500">
                      {todaySymptoms.symptoms.length} symptoms logged today
                    </p>
                  ) : (
                    <p className="text-sm text-neutral-500">Track how you're feeling</p>
                  )}
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-neutral-400" />
            </button>

            {/* Today's Symptoms */}
            {todaySymptoms && todaySymptoms.symptoms.length > 0 && (
              <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                <h3 className="font-medium text-neutral-800 mb-3">Today's Symptoms</h3>
                <div className="flex flex-wrap gap-2">
                  {todaySymptoms.symptoms.map((symptomId) => {
                    const symptom = CYCLE_SYMPTOMS.find((s) => s.id === symptomId)
                    return (
                      <span
                        key={symptomId}
                        className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                      >
                        {symptom?.label || symptomId}
                      </span>
                    )
                  })}
                </div>
                {todaySymptoms.symptom_severity && (
                  <p className="text-sm text-neutral-500 mt-2">
                    Severity: {todaySymptoms.symptom_severity}/5
                  </p>
                )}
              </div>
            )}

            {/* Phase Insights */}
            {phaseInsights && cycleInfo && (
              <CycleInsights
                insights={phaseInsights}
                dayOfCycle={cycleInfo.dayOfCycle}
                daysUntilNextPeriod={cycleInfo.daysUntilNextPeriod}
              />
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && periods.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-medium text-neutral-800 flex items-center gap-2">
              <History className="w-4 h-4" />
              Period History
            </h3>

            {periods.map((period) => {
              const PhaseIcon = phaseIcons.menstrual
              const startDate = parseISO(period.start_date)
              const endDate = period.end_date ? parseISO(period.end_date) : null
              const duration = endDate
                ? Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
                : null

              return (
                <div
                  key={period.id}
                  className="bg-white rounded-xl border border-neutral-200 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-rose-100">
                      <PhaseIcon className="w-4 h-4 text-rose-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-neutral-800">
                        {format(startDate, 'MMM d')}
                        {endDate && ` - ${format(endDate, 'MMM d')}`}
                        {!endDate && ' - ongoing'}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-neutral-500">
                        {duration && <span>{duration} days</span>}
                        {period.flow_intensity && (
                          <>
                            <span>•</span>
                            <span className="capitalize">{period.flow_intensity} flow</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Cycle Stats */}
            {periods.length >= 2 && (
              <div className="bg-neutral-50 rounded-xl p-4 mt-4">
                <h4 className="font-medium text-neutral-800 mb-2">Your Averages</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-neutral-500">Cycle Length</p>
                    <p className="font-semibold text-neutral-800">
                      ~{Math.round(
                        periods.slice(0, -1).reduce((acc, period, i) => {
                          const nextPeriod = periods[i + 1]
                          const diff = Math.ceil(
                            (parseISO(period.start_date).getTime() -
                              parseISO(nextPeriod.start_date).getTime()) /
                              (1000 * 60 * 60 * 24)
                          )
                          return acc + diff
                        }, 0) / (periods.length - 1)
                      )} days
                    </p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Period Length</p>
                    <p className="font-semibold text-neutral-800">
                      ~{Math.round(
                        periods
                          .filter((p) => p.end_date)
                          .reduce((acc, period) => {
                            const dur =
                              Math.ceil(
                                (parseISO(period.end_date!).getTime() -
                                  parseISO(period.start_date).getTime()) /
                                  (1000 * 60 * 60 * 24)
                              ) + 1
                            return acc + dur
                          }, 0) / periods.filter((p) => p.end_date).length || 5
                      )} days
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Period Logger Modal */}
      {showPeriodLogger && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-4 z-50">
          <div className="w-full max-w-md">
            <PeriodLogger
              isOnPeriod={!!currentPeriod}
              currentPeriodStart={currentPeriod?.start_date}
              onStartPeriod={handleStartPeriod}
              onEndPeriod={handleEndPeriod}
              onCancel={() => setShowPeriodLogger(false)}
            />
          </div>
        </div>
      )}

      {/* Symptom Tracker Modal */}
      {showSymptomTracker && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-4 z-50">
          <div className="w-full max-w-md">
            <SymptomTracker
              selectedSymptoms={todaySymptoms?.symptoms || []}
              severity={todaySymptoms?.symptom_severity || null}
              onSave={handleSaveSymptoms}
              onCancel={() => setShowSymptomTracker(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
