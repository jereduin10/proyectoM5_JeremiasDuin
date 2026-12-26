import { createContext } from 'react'
import type { CartItem, Product } from '../../../shared/types'

export interface CartContextValue {
  items: CartItem[]
  total: number
  itemCount: number
  loading: boolean
  error: boolean
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}

export const CartContext = createContext<CartContextValue | undefined>(undefined)