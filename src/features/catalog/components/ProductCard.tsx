import { Link } from 'react-router-dom'
import type { Product } from '../../../shared/types'
import { formatPrice } from '../../../shared/utils/format'

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to={`/product/${product.id}`}
      className="block overflow-hidden rounded border border-gray-200 bg-white"
    >
      <img src={product.imageUrl} alt={product.name} className="h-32 w-full object-cover sm:h-40" />
      <div className="p-3">
        <h3 className="truncate font-medium">{product.name}</h3>
        <p className="text-sm text-gray-500">{product.category}</p>
        <p className="mt-1 font-bold">{formatPrice(product.price)}</p>
      </div>
    </Link>
  )
}