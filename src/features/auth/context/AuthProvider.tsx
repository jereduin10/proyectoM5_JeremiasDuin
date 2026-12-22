import { useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../../shared/services/firebase'
import type { UserProfile } from '../../../shared/types'
import * as authService from '../services/authService'
import { AuthContext } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // Se ejecuta al abrir la app y cada vez que cambia la sesión
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null)
      } else {
        const profile = await authService.getUserProfile(firebaseUser.uid)
        if (profile) setUser(profile)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const register = async (email: string, password: string, name: string) => {
    setUser(await authService.registerWithEmail(email, password, name))
  }
  const login = async (email: string, password: string) => {
    setUser(await authService.loginWithEmail(email, password))
  }
  const loginGoogle = async () => {
    setUser(await authService.loginWithGoogle())
  }
  const logout = async () => {
    await authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, loginGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  )
}