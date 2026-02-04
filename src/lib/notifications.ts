export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications')
    return false
  }

  if (Notification.permission === 'granted') {
    return true
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }

  return false
}

export function sendNotification(title: string, options?: NotificationOptions): void {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      ...options,
    })
  }
}

export function scheduleInjectionReminder(nextDate: Date): void {
  const now = new Date()

  // Schedule reminder for morning of injection day (9 AM)
  const reminderDate = new Date(nextDate)
  reminderDate.setHours(9, 0, 0, 0)
  const reminderDiff = reminderDate.getTime() - now.getTime()

  if (reminderDiff > 0) {
    setTimeout(() => {
      sendNotification('Injection Reminder', {
        body: 'Today is your scheduled semiglutide injection day.',
        tag: 'injection-reminder',
      })
    }, reminderDiff)
  }

  // Also schedule a day-before reminder
  const dayBefore = new Date(reminderDate)
  dayBefore.setDate(dayBefore.getDate() - 1)
  const dayBeforeDiff = dayBefore.getTime() - now.getTime()

  if (dayBeforeDiff > 0) {
    setTimeout(() => {
      sendNotification('Upcoming Injection', {
        body: 'Your semiglutide injection is scheduled for tomorrow.',
        tag: 'injection-reminder-tomorrow',
      })
    }, dayBeforeDiff)
  }
}

export function scheduleDailyLoggingReminder(): void {
  const now = new Date()
  const evening = new Date()
  evening.setHours(19, 0, 0, 0)

  let timeDiff = evening.getTime() - now.getTime()
  if (timeDiff < 0) {
    // If it's past 7 PM, schedule for tomorrow
    evening.setDate(evening.getDate() + 1)
    timeDiff = evening.getTime() - now.getTime()
  }

  setTimeout(() => {
    sendNotification('Daily Check-in', {
      body: "Don't forget to log your meals, exercise, and mood today!",
      tag: 'daily-reminder',
    })
    // Reschedule for next day
    scheduleDailyLoggingReminder()
  }, timeDiff)
}
