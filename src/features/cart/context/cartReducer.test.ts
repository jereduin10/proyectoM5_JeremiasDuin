import { describe, expect, it } from 'vitest'
import type { Product } from '../../../shared/types'
import {
  cartReducer,
  getCartTotal,
  getItemCount,
  initialCartState,
} from './cartReducer'

const product: Product = {
  id: 'p1',
  name: 'Campera',
  description: 'desc',
  price: 1000,
  category: 'Ropa',
  imageUrl: 'x.jpg',
  stock: 3,
}

describe('cartReducer', () => {
  it('adds a new item with quantity 1', () => {
    const state = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    expect(state.items).toEqual([{ product, quantity: 1 }])
  })

  it('increments quantity when the product already exists', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const s2 = cartReducer(s1, { type: 'ADD_ITEM', product })
    expect(s2.items[0].quantity).toBe(2)
  })

  it('does not exceed stock', () => {
    const state = cartReducer(initialCartState, { type: 'ADD_ITEM', product, quantity: 10 })
    expect(state.items[0].quantity).toBe(3)
  })

  it('ignores products without stock', () => {
    const state = cartReducer(initialCartState, {
      type: 'ADD_ITEM',
      product: { ...product, stock: 0 },
    })
    expect(state.items).toHaveLength(0)
  })

  it('removes an item', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const s2 = cartReducer(s1, { type: 'REMOVE_ITEM', productId: 'p1' })
    expect(s2.items).toHaveLength(0)
  })

  it('updates quantity', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const s2 = cartReducer(s1, { type: 'UPDATE_QUANTITY', productId: 'p1', quantity: 2 })
    expect(s2.items[0].quantity).toBe(2)
  })

  it('removes the item when quantity is 0', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const s2 = cartReducer(s1, { type: 'UPDATE_QUANTITY', productId: 'p1', quantity: 0 })
    expect(s2.items).toHaveLength(0)
  })

  it('clamps quantity to stock on update', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const s2 = cartReducer(s1, { type: 'UPDATE_QUANTITY', productId: 'p1', quantity: 99 })
    expect(s2.items[0].quantity).toBe(3)
  })

  it('clears the cart', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    expect(cartReducer(s1, { type: 'CLEAR_CART' }).items).toEqual([])
  })

  it('does not mutate the previous state', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const snapshot = JSON.stringify(s1)
    cartReducer(s1, { type: 'ADD_ITEM', product })
    expect(JSON.stringify(s1)).toBe(snapshot)
  })

  it('calculates total and item count', () => {
    const items = [{ product, quantity: 2 }]
    expect(getCartTotal(items)).toBe(2000)
    expect(getItemCount(items)).toBe(2)
  })
})