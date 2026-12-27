import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'
import { formatPrice } from '../../../shared/utils/format'
import type { Order } from '../../../shared/types'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { getUserOrders } from '../services/orderService'

export default function OrdersPage() {
  const { user } = useAuth()
  const uid = user?.uid
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!uid) return
    let cancelled = false
    getUserOrders(uid)
      .then((data) => {
        if (!cancelled) setOrders(data)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
    return () => {
      cancelled = true
    }
  }, [uid])

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Mis órdenes</h1>

      {error ? (
        <p className="rounded bg-red-50 p-4 text-red-600">No pudimos cargar tus órdenes.</p>
      ) : orders === null ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded bg-gray-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <p>Todavía no hiciste ninguna compra.</p>
          <Link to="/" className="text-blue-600 underline">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="flex items-center justify-between rounded border border-gray-200 bg-white p-3"
            >
              <div>
                <p className="text-sm font-medium">
                  {new Date(order.createdAt).toLocaleDateString('es-AR')}
                </p>
                <p className="text-sm text-gray-500">{order.items.length} producto(s)</p>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatPrice(order.total)}</p>
                <OrderStatusBadge status={order.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}