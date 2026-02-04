export interface User {
  id: string
  email: string
  display_name?: string
  target_calories?: number
  target_weight?: number
  created_at: string
}

export interface FoodEntry {
  id: string
  user_id: string
  date: string
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  food_name: string
  calories: number
  protein?: number
  carbs?: number
  fat?: number
  serving_size?: string
  barcode?: string
  created_at: string
}

export interface CustomFood {
  id: string
  user_id: string
  name: string
  calories: number
  protein?: number
  carbs?: number
  fat?: number
  serving_size?: string
  created_at: string
}

export interface ExerciseEntry {
  id: string
  user_id: string
  date: string
  exercise_type: string
  duration_minutes: number
  calories_burned?: number
  notes?: string
  created_at: string
}

export interface WeightEntry {
  id: string
  user_id: string
  date: string
  weight: number
  unit: 'lbs' | 'kg'
  notes?: string
  created_at: string
}

export interface MoodEntry {
  id: string
  user_id: string
  date: string
  mood: 1 | 2 | 3 | 4 | 5
  notes?: string
  created_at: string
}

export interface MedicationEntry {
  id: string
  user_id: string
  date: string
  dosage: number
  unit: string
  injection_site: 'abdomen' | 'thigh_left' | 'thigh_right' | 'arm_left' | 'arm_right'
  notes?: string
  created_at: string
}

export interface OpenFoodFactsProduct {
  code: string
  product_name: string
  brands?: string
  nutriments?: {
    'energy-kcal_100g'?: number
    'energy-kcal_serving'?: number
    proteins_100g?: number
    proteins_serving?: number
    carbohydrates_100g?: number
    carbohydrates_serving?: number
    fat_100g?: number
    fat_serving?: number
  }
  serving_size?: string
  image_url?: string
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export const MEAL_TYPES: { value: MealType; label: string; icon: string }[] = [
  { value: 'breakfast', label: 'Breakfast', icon: '🌅' },
  { value: 'lunch', label: 'Lunch', icon: '☀️' },
  { value: 'dinner', label: 'Dinner', icon: '🌙' },
  { value: 'snack', label: 'Snack', icon: '🍎' },
]

export const EXERCISE_TYPES = [
  'Walking',
  'Running',
  'Cycling',
  'Swimming',
  'Weight Training',
  'Yoga',
  'HIIT',
  'Pilates',
  'Dancing',
  'Hiking',
  'Sports',
  'Other',
]

export const INJECTION_SITES: { value: MedicationEntry['injection_site']; label: string }[] = [
  { value: 'abdomen', label: 'Abdomen' },
  { value: 'thigh_left', label: 'Left Thigh' },
  { value: 'thigh_right', label: 'Right Thigh' },
  { value: 'arm_left', label: 'Left Arm' },
  { value: 'arm_right', label: 'Right Arm' },
]

export const MOOD_OPTIONS: { value: MoodEntry['mood']; emoji: string; label: string }[] = [
  { value: 1, emoji: '😢', label: 'Very Low' },
  { value: 2, emoji: '😔', label: 'Low' },
  { value: 3, emoji: '😐', label: 'Neutral' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
]
