import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Bell, Target } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Header } from '../components/layout'
import { Button, Input, Card, CardHeader } from '../components/ui'
import { requestNotificationPermission } from '../lib/notifications'

export function Profile() {
  const { user, profile, signOut, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [targetCalories, setTargetCalories] = useState(
    profile?.target_calories?.toString() || '2000'
  )
  const [targetWeight, setTargetWeight] = useState(
    profile?.target_weight?.toString() || ''
  )
  const [saving, setSaving] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    Notification.permission === 'granted'
  )

  async function handleSaveGoals() {
    setSaving(true)
    await updateProfile({
      target_calories: parseInt(targetCalories) || 2000,
      target_weight: parseFloat(targetWeight) || undefined,
    })
    setSaving(false)
  }

  async function handleEnableNotifications() {
    const granted = await requestNotificationPermission()
    setNotificationsEnabled(granted)
  }

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Profile" showBack />

      <div className="p-4 space-y-4">
        <Card>
          <CardHeader title="Account" subtitle={user?.email} />
        </Card>

        <Card>
          <CardHeader
            title="Daily Goals"
            subtitle="Set your targets"
            action={<Target size={20} className="text-neutral-400" />}
          />
          <div className="space-y-3 mt-4">
            <Input
              label="Calorie goal"
              type="number"
              value={targetCalories}
              onChange={(e) => setTargetCalories(e.target.value)}
              placeholder="2000"
            />
            <Input
              label="Target weight (lbs)"
              type="number"
              step="0.1"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
              placeholder="Optional"
            />
            <Button
              onClick={handleSaveGoals}
              loading={saving}
              className="w-full"
            >
              Save goals
            </Button>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Notifications"
            subtitle="Daily reminders and injection alerts"
            action={<Bell size={20} className="text-neutral-400" />}
          />
          <div className="mt-4">
            {notificationsEnabled ? (
              <p className="text-sm text-accent-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent-500" />
                Notifications enabled
              </p>
            ) : (
              <Button
                variant="secondary"
                onClick={handleEnableNotifications}
                className="w-full"
              >
                Enable notifications
              </Button>
            )}
          </div>
        </Card>

        <Card>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full text-red-500 hover:text-red-600 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Sign out</span>
          </button>
        </Card>
      </div>
    </div>
  )
}
