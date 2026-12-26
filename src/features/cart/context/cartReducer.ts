import type { CartItem, Product } from '../../../shared/types'

export interface CartState {
  items: CartItem[]
}

export const initialCartState: CartState = { items: [] }

export type CartAction =
  | { type: 'ADD_ITEM'; product: Product; quantity?: number }
  | { type: 'REMOVE_ITEM'; productId: string }
  | { type: 'UPDATE_QUANTITY'; productId: string; quantity: number }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_CART'; items: CartItem[] }

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product } = action
      const qty = action.quantity ?? 1
      if (product.stock <= 0 || qty <= 0) return state

      const exists = state.items.some((i) => i.product.id === product.id)
      if (exists) {
        return {
          items: state.items.map((i) =>
            i.product.id === product.id
              ? { product, quantity: Math.min(i.quantity + qty, product.stock) }
              : i,
          ),
        }
      }
      return {
        items: [...state.items, { product, quantity: Math.min(qty, product.stock) }],
      }
    }
    case 'REMOVE_ITEM':
      return { items: state.items.filter((i) => i.product.id !== action.productId) }

    case 'UPDATE_QUANTITY': {
      if (action.quantity <= 0) {
        return { items: state.items.filter((i) => i.product.id !== action.productId) }
      }
      return {
        items: state.items.map((i) =>
          i.product.id === action.productId
            ? { ...i, quantity: Math.min(action.quantity, i.product.stock) }
            : i,
        ),
      }
    }
    case 'CLEAR_CART':
      return initialCartState

    case 'SET_CART':
      return { items: action.items }

    default:
      return state
  }
}

export function getCartTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
}

export function getItemCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0)
}