import { vi } from 'vitest'
import type { UserProfile } from '../shared/types'

export const testUser: UserProfile = {
  uid: 'u1',
  email: 'test@test.com',
  displayName: 'Test',
  role: 'customer',
  createdAt: 0,
}

// Evita que se inicialice Firebase real al importar los módulos
export const firebaseMock = () => ({
  auth: {},
  db: {},
  googleProvider: {},
})

export const noop = vi.fn()