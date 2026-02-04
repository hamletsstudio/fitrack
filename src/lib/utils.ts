import { format, isToday, isYesterday, parseISO } from 'date-fns'

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date

  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'MMM d, yyyy')
}

export function formatDateShort(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'MMM d')
}

export function getDateString(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd')
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function calculateProgress(current: number, target: number): number {
  if (target <= 0) return 0
  return clamp((current / target) * 100, 0, 100)
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function getNextInjectionDate(lastDate: string, intervalDays: number = 7): Date {
  const last = parseISO(lastDate)
  return new Date(last.getTime() + intervalDays * 24 * 60 * 60 * 1000)
}

export function getDaysUntil(date: Date): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const target = new Date(date)
  target.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
}
