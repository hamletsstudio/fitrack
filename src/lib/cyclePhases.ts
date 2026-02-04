import { differenceInDays, addDays } from 'date-fns'

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal'

export interface CyclePhaseInfo {
  phase: CyclePhase
  dayOfCycle: number
  daysUntilNextPeriod: number | null
  daysUntilOvulation: number | null
  fertileWindow: boolean
}

export interface PhaseInsights {
  phase: CyclePhase
  title: string
  description: string
  energyLevel: 'low' | 'rising' | 'high' | 'declining'
  exerciseTips: string
  nutritionTips: string
  selfCareTips: string
  commonSymptoms: string[]
}

// Calculate which phase of the cycle based on cycle day
export function getCyclePhase(
  dayOfCycle: number,
  cycleLength: number = 28,
  periodLength: number = 5
): CyclePhase {
  // Menstrual phase: days 1-5 (during period)
  if (dayOfCycle <= periodLength) {
    return 'menstrual'
  }

  // Ovulation typically occurs around day 14 in a 28-day cycle
  // Adjust for different cycle lengths (ovulation is ~14 days before next period)
  const ovulationDay = cycleLength - 14

  // Follicular phase: from end of period to ovulation
  if (dayOfCycle <= ovulationDay - 2) {
    return 'follicular'
  }

  // Ovulation window: ~3 days around ovulation
  if (dayOfCycle <= ovulationDay + 1) {
    return 'ovulation'
  }

  // Luteal phase: after ovulation until next period
  return 'luteal'
}

// Calculate current cycle info based on last period start
export function calculateCycleInfo(
  lastPeriodStart: Date,
  today: Date = new Date(),
  cycleLength: number = 28,
  periodLength: number = 5
): CyclePhaseInfo {
  const dayOfCycle = differenceInDays(today, lastPeriodStart) + 1

  // If we're past the expected cycle length, they might be late
  const adjustedDayOfCycle = dayOfCycle > cycleLength + 7 ? dayOfCycle : dayOfCycle

  const phase = getCyclePhase(adjustedDayOfCycle, cycleLength, periodLength)

  const ovulationDay = cycleLength - 14
  const daysUntilOvulation = ovulationDay - dayOfCycle
  const daysUntilNextPeriod = cycleLength - dayOfCycle

  // Fertile window is typically 5 days before ovulation through ovulation day
  const fertileWindow = dayOfCycle >= ovulationDay - 5 && dayOfCycle <= ovulationDay + 1

  return {
    phase,
    dayOfCycle: adjustedDayOfCycle,
    daysUntilNextPeriod: daysUntilNextPeriod > 0 ? daysUntilNextPeriod : null,
    daysUntilOvulation: daysUntilOvulation > 0 ? daysUntilOvulation : null,
    fertileWindow,
  }
}

// Predict next period date
export function predictNextPeriod(
  lastPeriodStart: Date,
  cycleLength: number = 28
): Date {
  return addDays(lastPeriodStart, cycleLength)
}

// Predict ovulation date
export function predictOvulation(
  lastPeriodStart: Date,
  cycleLength: number = 28
): Date {
  // Ovulation typically occurs 14 days before next period
  return addDays(lastPeriodStart, cycleLength - 14)
}

// Get phase-specific insights
export function getPhaseInsights(phase: CyclePhase): PhaseInsights {
  const insights: Record<CyclePhase, PhaseInsights> = {
    menstrual: {
      phase: 'menstrual',
      title: 'Menstrual Phase',
      description: 'Your body is shedding the uterine lining. Energy may be lower, and rest is important.',
      energyLevel: 'low',
      exerciseTips: 'Gentle movement like walking, yoga, or stretching. Listen to your body and rest if needed. Avoid intense workouts if you feel fatigued.',
      nutritionTips: 'Focus on iron-rich foods (spinach, red meat, lentils) to replenish lost iron. Anti-inflammatory foods like fatty fish, turmeric, and ginger may help with cramps. Stay hydrated.',
      selfCareTips: 'Prioritize rest and sleep. Use heat for cramps. This is a great time for reflection and slower-paced activities.',
      commonSymptoms: ['Cramps', 'Fatigue', 'Lower back pain', 'Bloating', 'Headaches', 'Mood changes'],
    },
    follicular: {
      phase: 'follicular',
      title: 'Follicular Phase',
      description: 'Estrogen is rising! You may feel more energetic, creative, and social. Great time to start new projects.',
      energyLevel: 'rising',
      exerciseTips: 'Your energy is building - great time for cardio, strength training, and trying new workouts. Your body recovers faster during this phase.',
      nutritionTips: 'Support estrogen metabolism with cruciferous vegetables (broccoli, cauliflower). Lean proteins help build muscle. Fermented foods support gut health.',
      selfCareTips: 'Channel your rising energy into new projects or social activities. Great time for brainstorming and planning.',
      commonSymptoms: ['Increased energy', 'Better mood', 'Clearer skin', 'Higher motivation'],
    },
    ovulation: {
      phase: 'ovulation',
      title: 'Ovulation Phase',
      description: 'Peak energy and confidence! Estrogen peaks and you may feel your most social and communicative.',
      energyLevel: 'high',
      exerciseTips: 'Peak performance time! High-intensity workouts, heavy lifting, and challenging exercises. Your pain tolerance is higher.',
      nutritionTips: 'Support liver detox with leafy greens and fiber. Antioxidant-rich foods (berries, colorful vegetables). Light, fresh meals may feel best.',
      selfCareTips: 'Schedule important meetings, presentations, or social events. Your communication skills peak during this time.',
      commonSymptoms: ['High energy', 'Increased libido', 'Mild ovulation pain (mittelschmerz)', 'Clearer thinking', 'Breast tenderness'],
    },
    luteal: {
      phase: 'luteal',
      title: 'Luteal Phase',
      description: 'Progesterone rises then falls. Energy decreases toward the end. PMS symptoms may appear in the last week.',
      energyLevel: 'declining',
      exerciseTips: 'Moderate exercise early in this phase, then transition to gentler workouts like pilates, swimming, or light strength training as energy wanes.',
      nutritionTips: 'Complex carbs help with serotonin production and mood. Magnesium-rich foods (dark chocolate, nuts, seeds) may reduce PMS. Limit salt to reduce bloating.',
      selfCareTips: 'Focus on completing projects rather than starting new ones. Extra self-care in the last week. Prepare comfort items for your upcoming period.',
      commonSymptoms: ['Bloating', 'Breast tenderness', 'Mood swings', 'Food cravings', 'Fatigue', 'Irritability', 'Acne'],
    },
  }

  return insights[phase]
}

// Available symptoms for tracking
export const CYCLE_SYMPTOMS = [
  // Physical
  { id: 'cramps', label: 'Cramps', category: 'physical' },
  { id: 'bloating', label: 'Bloating', category: 'physical' },
  { id: 'headache', label: 'Headache', category: 'physical' },
  { id: 'backache', label: 'Back pain', category: 'physical' },
  { id: 'breast_tenderness', label: 'Breast tenderness', category: 'physical' },
  { id: 'fatigue', label: 'Fatigue', category: 'physical' },
  { id: 'nausea', label: 'Nausea', category: 'physical' },
  { id: 'acne', label: 'Acne', category: 'physical' },
  { id: 'insomnia', label: 'Insomnia', category: 'physical' },
  { id: 'hot_flashes', label: 'Hot flashes', category: 'physical' },

  // Emotional
  { id: 'mood_swings', label: 'Mood swings', category: 'emotional' },
  { id: 'irritability', label: 'Irritability', category: 'emotional' },
  { id: 'anxiety', label: 'Anxiety', category: 'emotional' },
  { id: 'sadness', label: 'Sadness', category: 'emotional' },
  { id: 'low_motivation', label: 'Low motivation', category: 'emotional' },

  // Other
  { id: 'cravings', label: 'Food cravings', category: 'other' },
  { id: 'high_energy', label: 'High energy', category: 'other' },
  { id: 'increased_libido', label: 'Increased libido', category: 'other' },
] as const

export type SymptomId = typeof CYCLE_SYMPTOMS[number]['id']
