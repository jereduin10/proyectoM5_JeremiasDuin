import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CartItem } from '../../../shared/types'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { InsufficientStockError, createOrder } from '../services/orderService'
import { simulatePayment } from '../services/paymentService'
import CheckoutPage from './CheckoutPage'

vi.mock('../../../shared/services/firebase', () => ({ auth: {}, db: {}, googleProvider: {} }))
vi.mock('../services/paymentService', () => ({ simulatePayment: vi.fn() }))
vi.mock('../services/orderService', () => ({
  createOrder: vi.fn(),
  InsufficientStockError: class extends Error {
    productName: string
    constructor(name: string) {
      super('stock')
      this.productName = name
    }
  },
}))

const items: CartItem[] = [
  {
    product: {
      id: 'p1',
      name: 'Campera',
      description: 'd',
      price: 1000,
      category: 'Ropa',
      imageUrl: 'x.jpg',
      stock: 5,
    },
    quantity: 2,
  },
]

describe('CheckoutPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(simulatePayment).mockResolvedValue(undefined)
  })

  it('shows an empty message when the cart has no items', () => {
    renderWithProviders(<CheckoutPage />)
    expect(screen.getByText('No hay nada para pagar.')).toBeInTheDocument()
  })

  it('creates the order and clears the cart on payment', async () => {
    vi.mocked(createOrder).mockResolvedValue('order1')
    const clearCart = vi.fn()
    renderWithProviders(<CheckoutPage />, { cart: { items, total: 2000, clearCart } })

    await userEvent.click(screen.getByRole('button', { name: /Pagar/ }))

    await waitFor(() => expect(createOrder).toHaveBeenCalledWith('u1', items))
    expect(clearCart).toHaveBeenCalled()
  })

  it('shows an error and keeps the cart when stock is insufficient', async () => {
    vi.mocked(createOrder).mockRejectedValue(new InsufficientStockError('Campera'))
    const clearCart = vi.fn()
    renderWithProviders(<CheckoutPage />, { cart: { items, total: 2000, clearCart } })

    await userEvent.click(screen.getByRole('button', { name: /Pagar/ }))

    expect(await screen.findByText(/No hay stock suficiente de "Campera"/)).toBeInTheDocument()
    expect(clearCart).not.toHaveBeenCalled()
  })
})