import { addDoc, collection, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { db } from '../../../shared/services/firebase'
import type { Product } from '../../../shared/types'

export type ProductInput = Omit<Product, 'id'>

export async function createProduct(data: ProductInput): Promise<string> {
  const ref = await addDoc(collection(db, 'products'), data)
  return ref.id
}

export function updateProduct(id: string, data: ProductInput): Promise<void> {
  return updateDoc(doc(db, 'products', id), data)
}

export function deleteProduct(id: string): Promise<void> {
  return deleteDoc(doc(db, 'products', id))
}