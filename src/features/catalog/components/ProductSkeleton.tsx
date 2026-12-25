export function ProductSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded border border-gray-200 bg-white">
      <div className="h-32 bg-gray-200 sm:h-40" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 rounded bg-gray-200" />
        <div className="h-3 w-1/2 rounded bg-gray-200" />
        <div className="h-4 w-1/3 rounded bg-gray-200" />
      </div>
    </div>
  )
}