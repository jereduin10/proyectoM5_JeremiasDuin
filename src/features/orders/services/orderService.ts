import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  where,
} from 'firebase/firestore'
import { db } from '../../../shared/services/firebase'
import type { CartItem, Order, OrderItem, Product } from '../../../shared/types'

export class InsufficientStockError extends Error {
  productName: string

  constructor(productName: string) {
    super(`Stock insuficiente para ${productName}`)
    this.name = 'InsufficientStockError'
    this.productName = productName
  }
}

export async function createOrder(userId: string, cartItems: CartItem[]): Promise<string> {
  const orderRef = doc(collection(db, 'orders')) // genera el ID sin escribir todavía

  await runTransaction(db, async (tx) => {
    // 1. LEER: en una transacción, todas las lecturas van antes de las escrituras
    const snaps = await Promise.all(
      cartItems.map((item) => tx.get(doc(db, 'products', item.product.id))),
    )

    // 2. VALIDAR y armar los items con datos frescos
    const orderItems: OrderItem[] = []
    let total = 0
    snaps.forEach((snap, i) => {
      const { quantity } = cartItems[i]
      if (!snap.exists()) throw new Error('Un producto del carrito ya no existe')
      const product = snap.data() as Omit<Product, 'id'>
      if (product.stock < quantity) throw new InsufficientStockError(product.name)
      orderItems.push({
        productId: snap.id,
        name: product.name,
        price: product.price,
        quantity,
      })
      total += product.price * quantity
    })

    // 3. ESCRIBIR: descontar stock y crear la orden
    snaps.forEach((snap, i) => {
      const current = (snap.data() as Omit<Product, 'id'>).stock
      tx.update(snap.ref, { stock: current - cartItems[i].quantity })
    })
    const order: Omit<Order, 'id'> = {
      userId,
      items: orderItems,
      total,
      status: 'pending',
      createdAt: Date.now(),
    }
    tx.set(orderRef, order)
  })

  return orderRef.id
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const snap = await getDocs(query(collection(db, 'orders'), where('userId', '==', userId)))
  const orders = snap.docs.map((d) => ({ ...(d.data() as Omit<Order, 'id'>), id: d.id }))
  // Ordenamos acá para no necesitar un índice compuesto en Firestore
  return orders.sort((a, b) => b.createdAt - a.createdAt)
}

export async function getOrderById(id: string): Promise<Order | null> {
  const snap = await getDoc(doc(db, 'orders', id))
  if (!snap.exists()) return null
  return { ...(snap.data() as Omit<Order, 'id'>), id: snap.id }
}