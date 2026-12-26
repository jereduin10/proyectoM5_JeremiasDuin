import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import type { CartItem, Product } from '../../../shared/types'
import { getCart, saveCart } from '../services/cartService'
import { CartContext } from './cartContext'
import { cartReducer, getCartTotal, getItemCount, initialCartState } from './cartReducer'

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const uid = user?.uid ?? null
  const [state, dispatch] = useReducer(cartReducer, initialCartState)
  const [loadedUid, setLoadedUid] = useState<string | null>(null)
  const [errorUid, setErrorUid] = useState<string | null>(null)
  const lastSaved = useRef<CartItem[] | null>(null)

  const ready = uid !== null && loadedUid === uid
  const items = ready ? state.items : []

  // Cargar el carrito desde Firestore cuando hay un usuario
  useEffect(() => {
    if (!uid) return
    let cancelled = false
    getCart(uid)
      .then((cloudItems) => {
        if (cancelled) return
        lastSaved.current = cloudItems
        dispatch({ type: 'SET_CART', items: cloudItems })
        setLoadedUid(uid)
      })
      .catch(() => {
        if (!cancelled) setErrorUid(uid)
      })
    return () => {
      cancelled = true
    }
  }, [uid])

  // Guardar en Firestore cada vez que cambian los items
  useEffect(() => {
    if (!uid || !ready) return
    if (state.items === lastSaved.current) return // no hubo cambios reales
    lastSaved.current = state.items
    saveCart(uid, state.items).catch((err) => console.error('Error saving cart', err))
  }, [state.items, uid, ready])

  const addItem = (product: Product, quantity?: number) => {
    if (ready) dispatch({ type: 'ADD_ITEM', product, quantity })
  }
  const removeItem = (productId: string) => {
    if (ready) dispatch({ type: 'REMOVE_ITEM', productId })
  }
  const updateQuantity = (productId: string, quantity: number) => {
    if (ready) dispatch({ type: 'UPDATE_QUANTITY', productId, quantity })
  }
  const clearCart = () => {
    if (ready) dispatch({ type: 'CLEAR_CART' })
  }

  return (
    <CartContext.Provider
      value={{
        items,
        total: getCartTotal(items),
        itemCount: getItemCount(items),
        loading: uid !== null && !ready && errorUid !== uid,
        error: uid !== null && errorUid === uid,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}