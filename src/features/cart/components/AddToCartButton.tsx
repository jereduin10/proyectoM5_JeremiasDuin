import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'
import type { Product } from '../../../shared/types'
import { useCart } from '../hooks/useCart'

export function AddToCartButton({ product }: { product: Product }) {
  const { user } = useAuth()
  const { addItem, loading } = useCart()
  const navigate = useNavigate()

  const handleClick = () => {
    if (!user) return navigate('/login')
    addItem(product)
  }

  const outOfStock = product.stock <= 0

  return (
    <button
      onClick={handleClick}
      disabled={outOfStock || loading}
      className="w-full rounded bg-blue-600 py-2 text-white disabled:opacity-50"
    >
      {outOfStock ? 'Sin stock' : 'Agregar al carrito'}
    </button>
  )
}