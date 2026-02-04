import { useState, useEffect } from 'react'
import { Plus, Syringe, Calendar, AlertCircle, Trash2, Bell } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { Header } from '../components/layout'
import { Card, CardHeader, Button, Modal, EmptyState } from '../components/ui'
import { InjectionForm } from '../components/medication'
import { useMedication } from '../hooks'
import { getDateString, formatDateShort } from '../lib/utils'
import { scheduleInjectionReminder, requestNotificationPermission } from '../lib/notifications'
import { INJECTION_SITES } from '../types'

export function Medication() {
  const {
    entries,
    loading,
    latestEntry,
    nextInjectionDate,
    daysUntilNext,
    suggestedSite,
    chartData,
    addEntry,
    deleteEntry,
  } = useMedication()

  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    if (nextInjectionDate) {
      requestNotificationPermission().then((granted) => {
        if (granted) {
          scheduleInjectionReminder(nextInjectionDate)
        }
      })
    }
  }, [nextInjectionDate])

  async function handleAddInjection(injection: {
    dosage: number
    unit: string
    injection_site: 'abdomen' | 'thigh_left' | 'thigh_right' | 'arm_left' | 'arm_right'
    notes?: string
  }) {
    await addEntry({
      ...injection,
      date: getDateString(new Date()),
    })
    setIsModalOpen(false)
  }

  function getNextInjectionStatus() {
    if (!nextInjectionDate || daysUntilNext === null) return null

    if (isPast(nextInjectionDate) && !isToday(nextInjectionDate)) {
      return { label: 'Overdue', color: 'text-red-500 bg-red-50', urgent: true }
    }
    if (isToday(nextInjectionDate)) {
      return { label: 'Due today', color: 'text-amber-600 bg-amber-50', urgent: true }
    }
    if (isTomorrow(nextInjectionDate)) {
      return { label: 'Tomorrow', color: 'text-accent-600 bg-accent-50', urgent: false }
    }
    return { label: `In ${daysUntilNext} days`, color: 'text-neutral-600 bg-neutral-100', urgent: false }
  }

  const status = getNextInjectionStatus()

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Medication" />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Medication" />

      <div className="p-4 space-y-4">
        {/* Next Injection Card */}
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-neutral-500">Semiglutide</p>
              <p className="text-lg font-semibold text-neutral-800 mt-1">
                Next Injection
              </p>
            </div>
            {status?.urgent && (
              <div className="p-2 rounded-full bg-amber-100">
                <Bell size={18} className="text-amber-600" />
              </div>
            )}
          </div>

          {nextInjectionDate ? (
            <div className="mt-4 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-neutral-400" />
                <span className="font-medium text-neutral-800">
                  {format(nextInjectionDate, 'EEEE, MMM d')}
                </span>
              </div>
              {status && (
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                  {status.label}
                </span>
              )}
            </div>
          ) : (
            <p className="mt-4 text-neutral-500">
              Log your first injection to start tracking
            </p>
          )}

          {latestEntry && (
            <div className="mt-4 pt-4 border-t border-neutral-100">
              <p className="text-sm text-neutral-500">Last injection</p>
              <p className="text-sm text-neutral-700 mt-1">
                {formatDateShort(latestEntry.date)} • {latestEntry.dosage} {latestEntry.unit} •{' '}
                {INJECTION_SITES.find((s) => s.value === latestEntry.injection_site)?.label}
              </p>
            </div>
          )}
        </Card>

        {/* Site Rotation Reminder */}
        {suggestedSite && entries.length > 0 && (
          <Card className="flex items-start gap-3 bg-accent-50 border border-accent-200">
            <AlertCircle size={20} className="text-accent-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-accent-800">Site rotation reminder</p>
              <p className="text-sm text-accent-700 mt-0.5">
                Consider using your{' '}
                <span className="font-medium">
                  {INJECTION_SITES.find((s) => s.value === suggestedSite)?.label.toLowerCase()}
                </span>{' '}
                for your next injection to rotate sites evenly.
              </p>
            </div>
          </Card>
        )}

        {/* Add Button */}
        <Button onClick={() => setIsModalOpen(true)} className="w-full">
          <Plus size={18} className="mr-2" />
          Log injection
        </Button>

        {/* Dosage Chart */}
        {chartData.length > 1 && (
          <Card>
            <CardHeader title="Dosage History" subtitle="Track your titration" />
            <div className="h-40 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => formatDateShort(date)}
                    tick={{ fontSize: 11, fill: '#a3a3a3' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 'auto']}
                    tick={{ fontSize: 11, fill: '#a3a3a3' }}
                    axisLine={false}
                    tickLine={false}
                    width={35}
                    tickFormatter={(value) => `${value}mg`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                    formatter={(value: number) => [`${value} mg`, 'Dosage']}
                    labelFormatter={(date) => formatDateShort(date)}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="dosage"
                    stroke="#3d8068"
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#3d8068' }}
                    activeDot={{ r: 6, fill: '#3d8068' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {/* History */}
        <Card padding="none">
          <CardHeader title="Injection History" className="p-4 pb-0" />

          {entries.length === 0 ? (
            <EmptyState
              icon={<Syringe size={40} />}
              title="No injections logged"
              description="Start tracking your semiglutide injections"
            />
          ) : (
            <div className="divide-y divide-neutral-50 max-h-64 overflow-y-auto">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-100 flex items-center justify-center">
                      <Syringe size={18} className="text-accent-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-800">
                        {entry.dosage} {entry.unit}
                      </p>
                      <p className="text-sm text-neutral-500">
                        {formatDateShort(entry.date)} •{' '}
                        {INJECTION_SITES.find((s) => s.value === entry.injection_site)?.label}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="p-1.5 rounded-lg text-neutral-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Injection">
        <InjectionForm
          onSubmit={handleAddInjection}
          onCancel={() => setIsModalOpen(false)}
          suggestedSite={suggestedSite}
          lastDosage={latestEntry?.dosage}
        />
      </Modal>
    </div>
  )
}
