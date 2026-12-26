import type { CartItem } from '../../../shared/types'
import { formatPrice } from '../../../shared/utils/format'

interface CartItemRowProps {
  item: CartItem
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

export function CartItemRow({ item, onQuantityChange, onRemove }: CartItemRowProps) {
  const { product, quantity } = item

  return (
    <div className="flex gap-3 rounded border border-gray-200 bg-white p-3">
      <img src={product.imageUrl} alt={product.name} className="h-20 w-20 rounded object-cover" />
      <div className="flex-1">
        <h3 className="font-medium">{product.name}</h3>
        <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
        <div className="mt-2 flex items-center gap-2">
          <button
            onClick={() => onQuantityChange(quantity - 1)}
            className="h-8 w-8 rounded border"
            aria-label="Disminuir cantidad"
          >
            -
          </button>
          <span className="w-6 text-center">{quantity}</span>
          <button
            onClick={() => onQuantityChange(quantity + 1)}
            disabled={quantity >= product.stock}
            className="h-8 w-8 rounded border disabled:opacity-40"
            aria-label="Aumentar cantidad"
          >
            +
          </button>
          <button onClick={onRemove} className="ml-auto text-sm text-red-600 underline">
            Eliminar
          </button>
        </div>
      </div>
      <p className="font-bold">{formatPrice(product.price * quantity)}</p>
    </div>
  )
}