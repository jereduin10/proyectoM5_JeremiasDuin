import { CATEGORIES } from '../constants'

interface CategoryFilterProps {
  selected: string
  onChange: (category: string) => void
}

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  const options = ['', ...CATEGORIES]

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {options.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`whitespace-nowrap rounded-full border px-4 py-1 text-sm ${
            selected === cat ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
          }`}
        >
          {cat || 'Todas'}
        </button>
      ))}
    </div>
  )
}