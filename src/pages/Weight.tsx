import { useState } from 'react'
import { Plus, TrendingDown, TrendingUp, Minus, Scale, Trash2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { Header } from '../components/layout'
import { Card, CardHeader, Button, Modal, Input, EmptyState } from '../components/ui'
import { useWeight } from '../hooks'
import { useAuth } from '../contexts/AuthContext'
import { getDateString, formatDateShort } from '../lib/utils'

export function Weight() {
  const { profile } = useAuth()
  const { entries, loading, latestWeight, weightChange, chartData, addEntry, deleteEntry } =
    useWeight()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newWeight, setNewWeight] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleAddWeight(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    await addEntry({
      date: getDateString(new Date()),
      weight: parseFloat(newWeight),
      unit: 'lbs',
      notes: notes || undefined,
    })

    setNewWeight('')
    setNotes('')
    setSaving(false)
    setIsModalOpen(false)
  }

  const targetWeight = profile?.target_weight
  const weightToGoal = latestWeight && targetWeight
    ? latestWeight.weight - targetWeight
    : null

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Weight" />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Weight" />

      <div className="p-4 space-y-4">
        {/* Current Weight Card */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">Current weight</p>
              <p className="text-3xl font-semibold text-neutral-800 mt-1">
                {latestWeight ? `${latestWeight.weight} lbs` : '— lbs'}
              </p>
              {weightChange !== null && (
                <div className="flex items-center gap-1 mt-2">
                  {weightChange < 0 ? (
                    <TrendingDown size={16} className="text-accent-500" />
                  ) : weightChange > 0 ? (
                    <TrendingUp size={16} className="text-amber-500" />
                  ) : (
                    <Minus size={16} className="text-neutral-400" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      weightChange < 0
                        ? 'text-accent-500'
                        : weightChange > 0
                        ? 'text-amber-500'
                        : 'text-neutral-400'
                    }`}
                  >
                    {weightChange > 0 ? '+' : ''}
                    {weightChange.toFixed(1)} lbs
                  </span>
                  <span className="text-sm text-neutral-400">since last weigh-in</span>
                </div>
              )}
            </div>

            {targetWeight && weightToGoal !== null && (
              <div className="text-right">
                <p className="text-sm text-neutral-500">Goal: {targetWeight} lbs</p>
                <p className="text-sm text-accent-600 mt-1">
                  {weightToGoal > 0
                    ? `${weightToGoal.toFixed(1)} lbs to go`
                    : 'Goal reached!'}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Add Button */}
        <Button onClick={() => setIsModalOpen(true)} className="w-full">
          <Plus size={18} className="mr-2" />
          Log weight
        </Button>

        {/* Chart */}
        {chartData.length > 1 && (
          <Card>
            <CardHeader title="Weight Trend" subtitle="Last 90 entries" />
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
                    domain={['dataMin - 5', 'dataMax + 5']}
                    tick={{ fontSize: 11, fill: '#a3a3a3' }}
                    axisLine={false}
                    tickLine={false}
                    width={40}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                    formatter={(value: number) => [`${value} lbs`, 'Weight']}
                    labelFormatter={(date) => formatDateShort(date)}
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#3d8068"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, fill: '#3d8068' }}
                  />
                  {targetWeight && (
                    <Line
                      type="monotone"
                      dataKey={() => targetWeight}
                      stroke="#d4d4d4"
                      strokeWidth={1}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {/* History */}
        <Card padding="none">
          <CardHeader title="History" className="p-4 pb-0" />

          {entries.length === 0 ? (
            <EmptyState
              icon={<Scale size={40} />}
              title="No weight logged"
              description="Start tracking your weight to see your progress"
            />
          ) : (
            <div className="divide-y divide-neutral-50 max-h-64 overflow-y-auto">
              {entries.slice(0, 20).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors group"
                >
                  <div>
                    <p className="font-medium text-neutral-800">{entry.weight} lbs</p>
                    <p className="text-sm text-neutral-500">{formatDateShort(entry.date)}</p>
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Weight">
        <form onSubmit={handleAddWeight} className="space-y-4">
          <Input
            label="Weight (lbs)"
            type="number"
            step="0.1"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            placeholder="Enter your weight"
            required
            autoFocus
          />

          <Input
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any notes"
          />

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving} className="flex-1">
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
