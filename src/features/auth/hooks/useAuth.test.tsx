import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { testUser } from '../../../test/mocks'
import { AuthProvider } from '../context/AuthProvider'
import { useAuth } from './useAuth'

vi.mock('../../../shared/services/firebase', () => ({ auth: {}, db: {}, googleProvider: {} }))
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn(),
}))
vi.mock('../services/authService', () => ({
  getUserProfile: vi.fn(),
  registerWithEmail: vi.fn(),
  loginWithEmail: vi.fn(),
  loginWithGoogle: vi.fn(),
  logout: vi.fn().mockResolvedValue(undefined),
}))

import { onAuthStateChanged } from 'firebase/auth'
import * as authService from '../services/authService'

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Simula que no hay sesión al iniciar
    vi.mocked(onAuthStateChanged).mockImplementation(((_auth: unknown, cb: (u: null) => void) => {
      cb(null)
      return () => {}
    }) as never)
  })

  it('throws when used outside an AuthProvider', () => {
    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth must be used within an AuthProvider',
    )
  })

  it('starts without a user once the session check finishes', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toBeNull()
  })

  it('sets the user after login', async () => {
    vi.mocked(authService.loginWithEmail).mockResolvedValue(testUser)
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(() => result.current.login('test@test.com', '123456'))

    expect(result.current.user).toEqual(testUser)
  })

  it('clears the user after logout', async () => {
    vi.mocked(authService.loginWithEmail).mockResolvedValue(testUser)
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(() => result.current.login('test@test.com', '123456'))
    await act(() => result.current.logout())

    expect(result.current.user).toBeNull()
  })
})