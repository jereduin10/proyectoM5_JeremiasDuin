import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../../../shared/services/firebase'
import type { CartItem } from '../../../shared/types'

export async function getCart(uid: string): Promise<CartItem[]> {
  const snap = await getDoc(doc(db, 'carts', uid))
  return snap.exists() ? (snap.data().items as CartItem[]) : []
}

export function saveCart(uid: string, items: CartItem[]): Promise<void> {
  return setDoc(doc(db, 'carts', uid), { items, updatedAt: Date.now() })
}