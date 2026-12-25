import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Product } from '../../../shared/types'
import { formatPrice } from '../../../shared/utils/format'
import { getProductById } from '../services/productService'

interface State {
  id: string
  product: Product | null
  error: boolean
}

export default function ProductDetailPage() {
  const { id = '' } = useParams()
  const [state, setState] = useState<State | null>(null)

  useEffect(() => {
    let cancelled = false
    getProductById(id)
      .then((product) => {
        if (!cancelled) setState({ id, product, error: false })
      })
      .catch(() => {
        if (!cancelled) setState({ id, product: null, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (!state || state.id !== id) return <p className="p-4">Cargando...</p>
  if (state.error) return <p className="p-4 text-red-600">Error al cargar el producto.</p>
  if (!state.product) return <p className="p-4">Producto no encontrado.</p>

  const { product } = state
  return (
    <div className="mx-auto max-w-3xl p-4">
      <Link to="/" className="text-sm text-blue-600 underline">
        ← Volver al catálogo
      </Link>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <img src={product.imageUrl} alt={product.name} className="w-full rounded object-cover" />
        <div>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-sm text-gray-500">{product.category}</p>
          <p className="my-3 text-2xl font-bold">{formatPrice(product.price)}</p>
          <p className="mb-3">{product.description}</p>
          <p className="mb-4 text-sm">
            {product.stock > 0 ? `Stock: ${product.stock}` : 'Sin stock'}
          </p>
          <button disabled className="w-full rounded bg-blue-600 py-2 text-white opacity-50">
            Agregar al carrito (próximamente)
          </button>
        </div>
      </div>
    </div>
  )
}