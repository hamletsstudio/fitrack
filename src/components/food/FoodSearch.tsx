import { useState, useEffect, useCallback, useRef } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Input } from '../ui'
import { searchFoods, getCaloriesFromProduct, getProductDisplayName } from '../../lib/openFoodFacts'
import type { OpenFoodFactsProduct } from '../../types'

interface FoodSearchProps {
  onSelect: (product: OpenFoodFactsProduct) => void
}

// Simple in-memory cache for search results
const searchCache = new Map<string, OpenFoodFactsProduct[]>()

export function FoodSearch({ onSelect }: FoodSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<OpenFoodFactsProduct[]>([])
  const [loading, setLoading] = useState(false)
  const currentSearchRef = useRef<string>('')

  const search = useCallback(async (searchQuery: string) => {
    const trimmed = searchQuery.trim().toLowerCase()
    if (!trimmed) {
      setResults([])
      return
    }

    // Check cache first - instant results
    if (searchCache.has(trimmed)) {
      setResults(searchCache.get(trimmed)!)
      return
    }

    // Track current search to ignore stale results
    currentSearchRef.current = trimmed

    setLoading(true)
    const foods = await searchFoods(searchQuery)

    // Only update if this is still the current search
    if (currentSearchRef.current === trimmed) {
      // Sort alphabetically by product name
      const sortedFoods = [...foods].sort((a, b) => {
        const nameA = getProductDisplayName(a).toLowerCase()
        const nameB = getProductDisplayName(b).toLowerCase()
        return nameA.localeCompare(nameB)
      })

      // Cache results
      if (sortedFoods.length > 0) {
        searchCache.set(trimmed, sortedFoods)
      }
      setResults(sortedFoods)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Longer debounce (500ms) to wait for user to finish typing
    const timer = setTimeout(() => {
      search(query)
    }, 500)

    return () => clearTimeout(timer)
  }, [query, search])

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
        />
        <Input
          type="text"
          placeholder="Search foods..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
        {loading && (
          <Loader2
            size={18}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 animate-spin"
          />
        )}
      </div>

      {results.length > 0 && (
        <div className="max-h-64 overflow-y-auto rounded-xl border border-neutral-200 divide-y divide-neutral-100">
          {results.map((product) => (
            <button
              key={product.code}
              onClick={() => onSelect(product)}
              className="w-full p-3 text-left hover:bg-neutral-50 transition-colors"
            >
              <p className="font-medium text-neutral-800 text-sm line-clamp-1">
                {getProductDisplayName(product)}
              </p>
              <p className="text-xs text-neutral-500 mt-0.5">
                {getCaloriesFromProduct(product)} cal
                {product.serving_size && ` • ${product.serving_size}`}
              </p>
            </button>
          ))}
        </div>
      )}

      {query && !loading && results.length === 0 && (
        <p className="text-sm text-neutral-500 text-center py-4">
          No results found. Try a different search or add a custom food.
        </p>
      )}
    </div>
  )
}
