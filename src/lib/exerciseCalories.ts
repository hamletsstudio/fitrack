// Calorie burn estimates per minute for various exercises
// Based on average values for a 150lb person, will scale by duration
export const EXERCISE_CALORIES_PER_MINUTE: Record<string, number> = {
  'Walking': 4,
  'Running': 11,
  'Cycling': 8,
  'Swimming': 10,
  'Weight Training': 5,
  'Yoga': 3,
  'HIIT': 12,
  'Pilates': 4,
  'Dancing': 6,
  'Hiking': 6,
  'Sports': 8,
  'Other': 5,
}

export function estimateCaloriesBurned(exerciseType: string, durationMinutes: number): number {
  const caloriesPerMinute = EXERCISE_CALORIES_PER_MINUTE[exerciseType] || 5
  return Math.round(caloriesPerMinute * durationMinutes)
}
