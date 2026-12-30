import { useState, type FormEvent } from 'react'
import { FormField } from '../../../shared/components/FormField'
import { validateRequired } from '../../../shared/utils/validators'
import { CATEGORIES } from '../../catalog/constants'
import type { ProductInput } from '../services/adminProductService'
import { uploadProductImage } from '../services/uploadService'

interface ProductFormProps {
  initial?: ProductInput
  submitLabel: string
  onSubmit: (data: ProductInput) => Promise<void>
}

type Errors = Partial<Record<keyof ProductInput, string>>

export function ProductForm({ initial, submitLabel, onSubmit }: ProductFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [price, setPrice] = useState(initial ? String(initial.price) : '')
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0])
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '')
  const [stock, setStock] = useState(initial ? String(initial.stock) : '')
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)

const handleFile = async (file: File | undefined) => {
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    setErrors((prev) => ({ ...prev, imageUrl: 'La imagen no puede superar 5 MB' }))
    return
  }
  setUploading(true)
  try {
    setImageUrl(await uploadProductImage(file))
    setErrors((prev) => ({ ...prev, imageUrl: undefined }))
  } catch {
    setErrors((prev) => ({ ...prev, imageUrl: 'No se pudo subir la imagen' }))
  } finally {
    setUploading(false)
  }
}

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const priceNum = Number(price)
    const stockNum = Number(stock)

    const newErrors: Errors = {
      name: validateRequired(name, 'El nombre'),
      description: validateRequired(description, 'La descripción'),
      imageUrl: validateRequired(imageUrl, 'La imagen'),
      price: !price || !(priceNum > 0) ? 'El precio debe ser mayor a 0' : undefined,
      stock:
        stock === '' || !Number.isInteger(stockNum) || stockNum < 0
          ? 'El stock debe ser un entero de 0 o más'
          : undefined,
    }
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) return

    setSubmitting(true)
    setSubmitError('')
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        price: priceNum,
        category,
        imageUrl: imageUrl.trim(),
        stock: stockNum,
      })
    } catch {
      setSubmitError('No se pudo guardar el producto. Intentá de nuevo.')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-lg">
      <FormField id="name" label="Nombre" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
      <FormField
        id="description"
        label="Descripción"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
      />
      <FormField
        id="price"
        label="Precio"
        type="number"
        min="0"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        error={errors.price}
      />
      <FormField
        id="stock"
        label="Stock"
        type="number"
        min="0"
        value={stock}
        onChange={(e) => setStock(e.target.value)}
        error={errors.stock}
      />
      <div className="mb-4">
        <label htmlFor="category" className="mb-1 block text-sm font-medium text-gray-700">
          Categoría
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-2">
  <label htmlFor="file" className="mb-1 block text-sm font-medium text-gray-700">
    Subir imagen (JPG, PNG o WebP)
  </label>
  <input
    id="file"
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={(e) => handleFile(e.target.files?.[0])}
  />
  {uploading && <p className="text-sm text-gray-500">Subiendo...</p>}
  {imageUrl && <img src={imageUrl} alt="Vista previa" className="mt-2 h-24 rounded" />}
</div>
      <FormField
        id="imageUrl"
        label="URL de la imagen"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        error={errors.imageUrl}
      />
      {submitError && <p className="mb-4 text-sm text-red-600">{submitError}</p>}
      <button
        type="submit"
        disabled={submitting || uploading}
        className="w-full rounded bg-blue-600 py-2 text-white disabled:opacity-50"
      >
        {submitting ? 'Guardando...' : submitLabel}
      </button>
    </form>
  )
}