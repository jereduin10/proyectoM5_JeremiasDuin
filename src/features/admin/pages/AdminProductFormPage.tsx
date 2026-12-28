import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getProductById } from '../../catalog/services/productService'
import type { Product } from '../../../shared/types'
import { ProductForm } from '../components/ProductForm'
import { createProduct, updateProduct, type ProductInput } from '../services/adminProductService'

interface State {
  id: string
  product: Product | null
  error: boolean
}

export default function AdminProductFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [state, setState] = useState<State | null>(null)

  useEffect(() => {
    if (!id) return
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

  const handleSubmit = async (data: ProductInput) => {
    if (id) await updateProduct(id, data)
    else await createProduct(data)
    navigate('/admin')
  }

  let content
  if (!id) {
    content = <ProductForm submitLabel="Crear producto" onSubmit={handleSubmit} />
  } else if (!state || state.id !== id) {
    content = <p>Cargando...</p>
  } else if (state.error) {
    content = <p className="text-red-600">Error al cargar el producto.</p>
  } else if (!state.product) {
    content = <p>Producto no encontrado.</p>
  } else {
    const { id: _id, ...initial } = state.product
    content = <ProductForm initial={initial} submitLabel="Guardar cambios" onSubmit={handleSubmit} />
  }

  return (
    <div>
      <Link to="/admin" className="text-sm text-blue-600 underline">
        ← Volver a productos
      </Link>
      <h1 className="my-4 text-2xl font-bold">{id ? 'Editar producto' : 'Nuevo producto'}</h1>
      {content}
    </div>
  )
}