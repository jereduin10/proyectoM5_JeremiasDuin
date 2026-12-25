import { useEffect, useState } from 'react'
import type { Product } from '../../../shared/types'
import { getProducts } from '../services/productService'

interface State {
  category: string
  products: Product[]
  error: boolean
}

// category = '' significa "todas"
export function useProducts(category: string) {
  const [state, setState] = useState<State | null>(null)

  useEffect(() => {
    let cancelled = false
    getProducts(category || undefined)
      .then((products) => {
        if (!cancelled) setState({ category, products, error: false })
      })
      .catch(() => {
        if (!cancelled) setState({ category, products: [], error: true })
      })
    return () => {
      cancelled = true
    }
  }, [category])

  const ready = state !== null && state.category === category
  return {
    products: ready ? state.products : [],
    loading: !ready,
    error: ready && state.error,
  }
}