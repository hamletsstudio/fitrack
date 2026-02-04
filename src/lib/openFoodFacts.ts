import type { OpenFoodFactsProduct } from '../types'

const BASE_URL = 'https://world.openfoodfacts.org'

export async function searchFoods(query: string): Promise<OpenFoodFactsProduct[]> {
  if (!query.trim()) return []

  try {
    const response = await fetch(
      `${BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=20`
    )

    if (!response.ok) {
      throw new Error('Failed to search foods')
    }

    const data = await response.json()
    return (data.products || []).filter(
      (p: OpenFoodFactsProduct) => p.product_name && p.nutriments
    )
  } catch (error) {
    console.error('Error searching foods:', error)
    return []
  }
}

export async function getFoodByBarcode(barcode: string): Promise<OpenFoodFactsProduct | null> {
  if (!barcode.trim()) return null

  try {
    const response = await fetch(`${BASE_URL}/api/v0/product/${barcode}.json`)

    if (!response.ok) {
      throw new Error('Failed to fetch product')
    }

    const data = await response.json()
    if (data.status === 1 && data.product) {
      return data.product
    }
    return null
  } catch (error) {
    console.error('Error fetching product by barcode:', error)
    return null
  }
}

export function getCaloriesFromProduct(product: OpenFoodFactsProduct): number {
  const nutriments = product.nutriments
  if (!nutriments) return 0

  // Prefer serving size if available, otherwise use 100g
  return Math.round(
    nutriments['energy-kcal_serving'] || nutriments['energy-kcal_100g'] || 0
  )
}

export function getProductDisplayName(product: OpenFoodFactsProduct): string {
  const name = product.product_name || 'Unknown Product'
  const brand = product.brands
  return brand ? `${name} (${brand})` : name
}
