import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext, type AuthContextValue } from '../features/auth/context/authContext'
import { CartContext, type CartContextValue } from '../features/cart/context/cartContext'
import { testUser } from './mocks'

export const defaultAuth: AuthContextValue = {
  user: testUser,
  loading: false,
  register: async () => {},
  login: async () => {},
  loginGoogle: async () => {},
  logout: async () => {},
}

export const defaultCart: CartContextValue = {
  items: [],
  total: 0,
  itemCount: 0,
  loading: false,
  error: false,
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
}

interface Options {
  auth?: Partial<AuthContextValue>
  cart?: Partial<CartContextValue>
  route?: string
}

export function renderWithProviders(ui: ReactElement, options: Options = {}) {
  const { auth, cart, route = '/' } = options
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthContext.Provider value={{ ...defaultAuth, ...auth }}>
        <CartContext.Provider value={{ ...defaultCart, ...cart }}>{ui}</CartContext.Provider>
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}