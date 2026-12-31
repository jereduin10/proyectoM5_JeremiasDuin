import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../../../shared/types'
import { testUser } from '../../../test/mocks'
import { AuthContext } from '../../auth/context/authContext'
import { CartProvider } from '../context/CartProvider'
import { useCart } from './useCart'

vi.mock('../../../shared/services/firebase', () => ({ auth: {}, db: {}, googleProvider: {} }))
vi.mock('../services/cartService', () => ({
  getCart: vi.fn().mockResolvedValue([]),
  saveCart: vi.fn().mockResolvedValue(undefined),
}))

import { getCart, saveCart } from '../services/cartService'

const product: Product = {
  id: 'p1',
  name: 'Campera',
  description: 'desc',
  price: 1000,
  category: 'Ropa',
  imageUrl: 'x.jpg',
  stock: 5,
}

const authValue = {
  user: testUser,
  loading: false,
  register: vi.fn(),
  login: vi.fn(),
  loginGoogle: vi.fn(),
  logout: vi.fn(),
}

function wrapper({ children }: { children: ReactNode }) {
  return (
    <AuthContext.Provider value={authValue}>
      <CartProvider>{children}</CartProvider>
    </AuthContext.Provider>
  )
}

describe('useCart', () => {
  beforeEach(() => {
    vi.mocked(getCart).mockResolvedValue([])
    vi.mocked(saveCart).mockClear()
  })

  it('throws when used outside a CartProvider', () => {
    expect(() => renderHook(() => useCart())).toThrow(
      'useCart must be used within a CartProvider',
    )
  })

  it('loads the cart and adds an item', async () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.addItem(product, 2))

    expect(result.current.items).toHaveLength(1)
    expect(result.current.itemCount).toBe(2)
    expect(result.current.total).toBe(2000)
  })

  it('saves the cart to the service after a change', async () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.addItem(product))

    await waitFor(() => expect(saveCart).toHaveBeenCalledWith('u1', expect.any(Array)))
  })

  it('removes an item and updates the total', async () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.addItem(product, 2))
    act(() => result.current.removeItem('p1'))

    expect(result.current.items).toHaveLength(0)
    expect(result.current.total).toBe(0)
  })
})