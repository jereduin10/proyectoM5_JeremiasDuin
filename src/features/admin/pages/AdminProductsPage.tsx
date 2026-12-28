import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../../catalog/services/productService'
import { formatPrice } from '../../../shared/utils/format'
import type { Product } from '../../../shared/types'
import { deleteProduct } from '../services/adminProductService'

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getProducts()
      .then((data) => {
        if (!cancelled) setProducts(data)
      })
      .catch(() => {
        if (!cancelled) setError('No pudimos cargar los productos.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`¿Eliminar "${product.name}"?`)) return
    try {
      await deleteProduct(product.id)
      setProducts((prev) => prev?.filter((p) => p.id !== product.id) ?? null)
    } catch {
      setError('No se pudo eliminar el producto.')
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Productos</h1>
        <Link to="/admin/products/new" className="rounded bg-blue-600 px-3 py-2 text-sm text-white">
          Nuevo producto
        </Link>
      </div>

      {error && <p className="mb-3 rounded bg-red-50 p-3 text-red-600">{error}</p>}

      {products === null && !error ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded bg-gray-200" />
          ))}
        </div>
      ) : products?.length === 0 ? (
        <p className="p-8 text-center text-gray-500">No hay productos cargados.</p>
      ) : (
        <div className="space-y-2">
          {products?.map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded border bg-white p-3">
              <img src={p.imageUrl} alt={p.name} className="h-12 w-12 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{p.name}</p>
                <p className="text-sm text-gray-500">
                  {p.category} · {formatPrice(p.price)} · Stock {p.stock}
                </p>
              </div>
              <Link to={`/admin/products/${p.id}/edit`} className="text-sm text-blue-600 underline">
                Editar
              </Link>
              <button onClick={() => handleDelete(p)} className="text-sm text-red-600 underline">
                Eliminar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}