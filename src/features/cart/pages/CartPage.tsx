import { Link } from 'react-router-dom'
import { formatPrice } from '../../../shared/utils/format'
import { CartItemRow } from '../components/CartItemRow'
import { useCart } from '../hooks/useCart'

export default function CartPage() {
  const { items, total, loading, error, updateQuantity, removeItem } = useCart()

  if (loading) return <p className="p-4">Cargando carrito...</p>
  if (error) {
    return <p className="p-4 text-red-600">No pudimos cargar tu carrito. Intentá de nuevo más tarde.</p>
  }

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Tu carrito</h1>

      {items.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <p>Tu carrito está vacío.</p>
          <Link to="/" className="text-blue-600 underline">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => (
              <CartItemRow
                key={item.product.id}
                item={item}
                onQuantityChange={(q) => updateQuantity(item.product.id, q)}
                onRemove={() => removeItem(item.product.id)}
              />
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t pt-4">
            <span className="text-lg">Total</span>
            <span className="text-xl font-bold">{formatPrice(total)}</span>
          </div>
          <Link
        to="/checkout"
        className="mt-4 block w-full rounded bg-blue-600 py-2 text-center text-white"
        >
         Ir al checkout
        </Link>
        </>
      )}
    </div>
  )
}