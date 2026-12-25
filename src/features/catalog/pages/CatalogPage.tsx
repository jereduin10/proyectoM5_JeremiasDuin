import { useState } from 'react'
import { useDebounce } from '../../../shared/hooks/useDebounce'
import { CategoryFilter } from '../components/CategoryFilter'
import { ProductCard } from '../components/ProductCard'
import { ProductSkeleton } from '../components/ProductSkeleton'
import { useProducts } from '../hooks/useProducts'

export default function CatalogPage() {
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const { products, loading, error } = useProducts(category)

  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(debouncedSearch.trim().toLowerCase()),
  )

  return (
    <div className="mx-auto max-w-6xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Catálogo</h1>
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nombre..."
        className="mb-3 w-full rounded border border-gray-300 px-3 py-2"
      />
      <CategoryFilter selected={category} onChange={setCategory} />

      <div className="mt-4">
        {error ? (
          <p className="rounded bg-red-50 p-4 text-red-600">
            No pudimos cargar los productos. Intentá de nuevo más tarde.
          </p>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <p className="p-8 text-center text-gray-500">No se encontraron productos.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}