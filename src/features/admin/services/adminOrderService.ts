import { collection, doc, getDocs, updateDoc } from 'firebase/firestore'
import { db } from '../../../shared/services/firebase'
import type { Order, OrderStatus } from '../../../shared/types'

export async function getAllOrders(): Promise<Order[]> {
  const snap = await getDocs(collection(db, 'orders'))
  const orders = snap.docs.map((d) => ({ ...(d.data() as Omit<Order, 'id'>), id: d.id }))
  return orders.sort((a, b) => b.createdAt - a.createdAt)
}

export function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  return updateDoc(doc(db, 'orders', id), { status })
}