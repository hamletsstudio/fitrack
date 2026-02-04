import { useState, useEffect } from 'react'
import { Smile } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { Header } from '../components/layout'
import { Card, CardHeader, Button, Input, EmptyState } from '../components/ui'
import { MoodSelector } from '../components/mood'
import { useMood, useMoodHistory } from '../hooks'
import { formatDateShort } from '../lib/utils'
import type { MoodEntry } from '../types'
import { MOOD_OPTIONS } from '../types'

export function Mood() {
  const [selectedDate] = useState(new Date())
  const { entry, loading, saveEntry } = useMood(selectedDate)
  const { entries: historyEntries, averageMood } = useMoodHistory(30)

  const [selectedMood, setSelectedMood] = useState<MoodEntry['mood'] | undefined>(
    entry?.mood
  )
  const [notes, setNotes] = useState(entry?.notes || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (entry) {
      setSelectedMood(entry.mood)
      setNotes(entry.notes || '')
    }
  }, [entry])

  async function handleSave() {
    if (!selectedMood) return

    setSaving(true)
    await saveEntry(selectedMood, notes || undefined)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const chartData = historyEntries.map((e) => ({
    date: e.date,
    mood: e.mood,
  }))

  const getMoodEmoji = (mood: number) => {
    const option = MOOD_OPTIONS.find((o) => o.value === mood)
    return option?.emoji || '😐'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Mood" />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Mood" />

      <div className="p-4 space-y-4">
        {/* Today's Mood */}
        <Card>
          <CardHeader
            title="How are you feeling today?"
            subtitle={entry ? 'Update your mood anytime' : 'Track your daily mood'}
          />

          <div className="space-y-4 mt-4">
            <MoodSelector value={selectedMood} onChange={setSelectedMood} />

            <Input
              label="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What's on your mind?"
            />

            <Button
              onClick={handleSave}
              loading={saving}
              disabled={!selectedMood}
              className="w-full"
            >
              {saved ? 'Saved!' : entry ? 'Update mood' : 'Save mood'}
            </Button>
          </div>
        </Card>

        {/* Stats */}
        {averageMood && (
          <Card className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-accent-100 flex items-center justify-center text-2xl">
              {getMoodEmoji(Math.round(averageMood))}
            </div>
            <div>
              <p className="text-sm text-neutral-500">30-day average</p>
              <p className="text-xl font-semibold text-neutral-800">
                {averageMood.toFixed(1)} / 5
              </p>
            </div>
          </Card>
        )}

        {/* Chart */}
        {chartData.length > 1 && (
          <Card>
            <CardHeader title="Mood Trend" subtitle="Last 30 days" />
            <div className="h-48 mt-4">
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
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fontSize: 11, fill: '#a3a3a3' }}
                    axisLine={false}
                    tickLine={false}
                    width={30}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                    formatter={(value: number) => [
                      `${getMoodEmoji(value)} ${MOOD_OPTIONS.find((o) => o.value === value)?.label}`,
                      'Mood',
                    ]}
                    labelFormatter={(date) => formatDateShort(date)}
                  />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    stroke="#3d8068"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#3d8068' }}
                    activeDot={{ r: 5, fill: '#3d8068' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {/* History */}
        {historyEntries.length > 0 && (
          <Card padding="none">
            <CardHeader title="Recent Moods" className="p-4 pb-0" />
            <div className="divide-y divide-neutral-50 max-h-64 overflow-y-auto">
              {[...historyEntries].reverse().slice(0, 14).map((entry) => (
                <div key={entry.id} className="flex items-center gap-3 p-4">
                  <span className="text-2xl">{getMoodEmoji(entry.mood)}</span>
                  <div className="flex-1">
                    <p className="font-medium text-neutral-800">
                      {MOOD_OPTIONS.find((o) => o.value === entry.mood)?.label}
                    </p>
                    <p className="text-sm text-neutral-500">{formatDateShort(entry.date)}</p>
                  </div>
                  {entry.notes && (
                    <p className="text-sm text-neutral-400 truncate max-w-32">
                      {entry.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {historyEntries.length === 0 && !entry && (
          <EmptyState
            icon={<Smile size={40} />}
            title="Start tracking your mood"
            description="Log how you're feeling each day to see patterns over time"
          />
        )}
      </div>
    </div>
  )
}
