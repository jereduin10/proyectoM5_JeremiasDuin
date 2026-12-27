import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'
import { useCart } from '../../cart/hooks/useCart'
import { formatPrice } from '../../../shared/utils/format'
import { createOrder, InsufficientStockError } from '../services/orderService'
import { simulatePayment } from '../services/paymentService'

export default function CheckoutPage() {
  const { user } = useAuth()
  const { items, total, loading, clearCart } = useCart()
  const navigate = useNavigate()
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  if (loading) return <p className="p-4">Cargando...</p>

  if (items.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>No hay nada para pagar.</p>
        <Link to="/" className="text-blue-600 underline">
          Ir al catálogo
        </Link>
      </div>
    )
  }

  const handlePay = async () => {
    if (!user) return
    setProcessing(true)
    setError('')
    try {
      await simulatePayment()
      const orderId = await createOrder(user.uid, items)
      clearCart()
      navigate(`/orders/${orderId}`)
    } catch (err) {
      setError(
        err instanceof InsufficientStockError
          ? `No hay stock suficiente de "${err.productName}". Ajustá la cantidad en tu carrito.`
          : 'No pudimos procesar tu compra. Intentá de nuevo.',
      )
      setProcessing(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Confirmar compra</h1>
      <div className="space-y-2 rounded border border-gray-200 bg-white p-4">
        {items.map(({ product, quantity }) => (
          <div key={product.id} className="flex justify-between text-sm">
            <span>
              {product.name} x{quantity}
            </span>
            <span>{formatPrice(product.price * quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-2 text-lg font-bold">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      <p className="mt-3 text-sm text-gray-500">
        Pago simulado: no se realiza ningún cobro real.
      </p>
      {error && <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      <button
        onClick={handlePay}
        disabled={processing}
        className="mt-4 w-full rounded bg-blue-600 py-2 text-white disabled:opacity-50"
      >
        {processing ? 'Procesando pago...' : 'Pagar (simulado)'}
      </button>
      <Link to="/cart" className="mt-3 block text-center text-sm text-blue-600 underline">
        Volver al carrito
      </Link>
    </div>
  )
}