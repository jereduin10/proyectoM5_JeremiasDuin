import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../../shared/utils/format'
import type { Order, OrderStatus } from '../../../shared/types'
import { OrderStatusBadge } from '../../orders/components/OrderStatusBadge'
import { getAllOrders, updateOrderStatus } from '../services/adminOrderService'

const STATUSES: OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled']
const LABELS: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  processing: 'En proceso',
  completed: 'Completada',
  cancelled: 'Cancelada',
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [filter, setFilter] = useState<OrderStatus | ''>('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getAllOrders()
      .then((data) => {
        if (!cancelled) setOrders(data)
      })
      .catch(() => {
        if (!cancelled) setError('No pudimos cargar las órdenes.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleStatusChange = async (order: Order, status: OrderStatus) => {
    setError('')
    try {
      await updateOrderStatus(order.id, status)
      setOrders((prev) => prev?.map((o) => (o.id === order.id ? { ...o, status } : o)) ?? null)
    } catch {
      setError('No se pudo cambiar el estado.')
    }
  }

  const visible = orders?.filter((o) => !filter || o.status === filter)

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Órdenes</h1>

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value as OrderStatus | '')}
        className="mb-4 rounded border border-gray-300 px-3 py-2"
        aria-label="Filtrar por estado"
      >
        <option value="">Todos los estados</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {LABELS[s]}
          </option>
        ))}
      </select>

      {error && <p className="mb-3 rounded bg-red-50 p-3 text-red-600">{error}</p>}

      {orders === null && !error ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded bg-gray-200" />
          ))}
        </div>
      ) : visible?.length === 0 ? (
        <p className="p-8 text-center text-gray-500">No hay órdenes para mostrar.</p>
      ) : (
        <div className="space-y-2">
          {visible?.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center gap-3 rounded border bg-white p-3">
              <div className="flex-1">
                <Link
                to={`/orders/${o.id}`}
                state={{ from: '/admin/orders' }}
                className="font-medium text-blue-600 underline"
>
                  #{o.id.slice(0, 8)}
                </Link>
                <p className="text-sm text-gray-500">
                  {new Date(o.createdAt).toLocaleString('es-AR')} · {formatPrice(o.total)}
                </p>
              </div>
              <OrderStatusBadge status={o.status} />
              <select
                value={o.status}
                onChange={(e) => handleStatusChange(o, e.target.value as OrderStatus)}
                className="rounded border border-gray-300 px-2 py-1 text-sm"
                aria-label="Cambiar estado"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}