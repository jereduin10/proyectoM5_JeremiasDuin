import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../../shared/services/firebase'
import type { Product } from '../../../shared/types'

const productsRef = collection(db, 'products')

export async function getProducts(category?: string): Promise<Product[]> {
  const q = category ? query(productsRef, where('category', '==', category)) : productsRef
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Product, 'id'>), id: d.id }))
}

export async function getProductById(id: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, 'products', id))
  if (!snap.exists()) return null
  return { ...(snap.data() as Omit<Product, 'id'>), id: snap.id }
}