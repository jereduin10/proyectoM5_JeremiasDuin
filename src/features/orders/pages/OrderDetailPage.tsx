import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'
import { formatPrice } from '../../../shared/utils/format'
import type { Order } from '../../../shared/types'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { getOrderById } from '../services/orderService'

interface State {
  id: string
  order: Order | null
  error: boolean
}

export default function OrderDetailPage() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const location = useLocation()
const from = (location.state as { from?: string } | null)?.from
const backTo = from ?? '/orders'
const backLabel = from === '/admin/orders' ? '← Órdenes' : '← Mis órdenes'
  const [state, setState] = useState<State | null>(null)

  useEffect(() => {
    let cancelled = false
    getOrderById(id)
      .then((order) => {
        if (!cancelled) setState({ id, order, error: false })
      })
      .catch(() => {
        if (!cancelled) setState({ id, order: null, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (!state || state.id !== id) return <p className="p-4">Cargando...</p>
  if (state.error) return <p className="p-4 text-red-600">Error al cargar la orden.</p>

  const { order } = state
  // Un cliente solo puede ver sus propias órdenes (el admin puede ver todas)
  const allowed = order && user && (order.userId === user.uid || user.role === 'admin')
  if (!order || !allowed) return <p className="p-4">Orden no encontrada.</p>

  return (
    <div className="mx-auto max-w-2xl p-4">
     <Link to={backTo} className="text-sm text-blue-600 underline">
  {backLabel}
</Link>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Detalle de la orden</h1>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="text-sm text-gray-500">
        {new Date(order.createdAt).toLocaleString('es-AR')} · #{order.id.slice(0, 8)}
      </p>

      <div className="mt-4 space-y-2 rounded border border-gray-200 bg-white p-4">
        {order.items.map((item) => (
          <div key={item.productId} className="flex justify-between text-sm">
            <span>
              {item.name} x{item.quantity} ({formatPrice(item.price)} c/u)
            </span>
            <span>{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-2 text-lg font-bold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>
    </div>
  )
}