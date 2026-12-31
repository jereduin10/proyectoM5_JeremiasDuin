import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Product } from '../../../shared/types'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { AddToCartButton } from './AddToCartButton'

vi.mock('../../../shared/services/firebase', () => ({ auth: {}, db: {}, googleProvider: {} }))

const product: Product = {
  id: 'p1',
  name: 'Campera',
  description: 'desc',
  price: 1000,
  category: 'Ropa',
  imageUrl: 'x.jpg',
  stock: 5,
}

describe('AddToCartButton', () => {
  it('adds the product when the user is logged in', async () => {
    const addItem = vi.fn()
    renderWithProviders(<AddToCartButton product={product} />, { cart: { addItem } })

    await userEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))

    expect(addItem).toHaveBeenCalledWith(product)
  })

  it('does not add the product when there is no session', async () => {
    const addItem = vi.fn()
    renderWithProviders(<AddToCartButton product={product} />, {
      auth: { user: null },
      cart: { addItem },
    })

    await userEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))

    expect(addItem).not.toHaveBeenCalled()
  })

  it('is disabled when there is no stock', () => {
    renderWithProviders(<AddToCartButton product={{ ...product, stock: 0 }} />)

    expect(screen.getByRole('button', { name: 'Sin stock' })).toBeDisabled()
  })
})