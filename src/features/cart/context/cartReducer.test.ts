import { describe, expect, it } from 'vitest'
import type { CartItem, Product } from '../../../shared/types'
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

    // Caso 1: UPDATE_QUANTITY sobre un producto que no está en el carrito
  it('ignores UPDATE_QUANTITY for a product not in the cart', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const s2 = cartReducer(s1, { type: 'UPDATE_QUANTITY', productId: 'nope', quantity: 2 })
    expect(s2.items).toEqual(s1.items)
  })

  // Caso 2: REMOVE_ITEM con un ID inexistente
  it('ignores REMOVE_ITEM for an unknown product id', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const s2 = cartReducer(s1, { type: 'REMOVE_ITEM', productId: 'nope' })
    expect(s2.items).toEqual(s1.items)
  })

  // Caso 4: ADD_ITEM con cantidad 0 o negativa
  it('ignores ADD_ITEM with quantity 0 or negative', () => {
    const s0 = cartReducer(initialCartState, { type: 'ADD_ITEM', product, quantity: 0 })
    const sNeg = cartReducer(initialCartState, { type: 'ADD_ITEM', product, quantity: -2 })
    expect(s0.items).toHaveLength(0)
    expect(sNeg.items).toHaveLength(0)
  })

  // Caso 5: item que ya está en el máximo de stock
  it('does not increase quantity when the item is already at max stock', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product, quantity: 3 })
    const s2 = cartReducer(s1, { type: 'ADD_ITEM', product })
    expect(s2.items[0].quantity).toBe(3)
  })

  // Caso 7: SET_CART reemplaza los items (y con lista vacía, vacía el carrito)
  it('replaces the items with SET_CART', () => {
    const s1 = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    const newItems: CartItem[] = [{ product: { ...product, id: 'p2' }, quantity: 1 }]

    const s2 = cartReducer(s1, { type: 'SET_CART', items: newItems })
    expect(s2.items).toEqual(newItems)

    const s3 = cartReducer(s2, { type: 'SET_CART', items: [] })
    expect(s3.items).toEqual([])
  })

  // Caso 8: operar sobre un producto no afecta a los demás
  it('does not affect other products when updating or removing one', () => {
    const other: Product = { ...product, id: 'p2', name: 'Botas', price: 500 }
    let state = cartReducer(initialCartState, { type: 'ADD_ITEM', product })
    state = cartReducer(state, { type: 'ADD_ITEM', product: other, quantity: 2 })

    state = cartReducer(state, { type: 'UPDATE_QUANTITY', productId: 'p1', quantity: 3 })
    expect(state.items.find((i) => i.product.id === 'p2')?.quantity).toBe(2)

    state = cartReducer(state, { type: 'REMOVE_ITEM', productId: 'p1' })
    expect(state.items).toHaveLength(1)
    expect(state.items[0].product.id).toBe('p2')
  })
})