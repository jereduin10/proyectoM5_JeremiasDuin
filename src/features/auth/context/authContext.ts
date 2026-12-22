import { createContext } from 'react'
import type { UserProfile } from '../../../shared/types'

export interface AuthContextValue {
  user: UserProfile | null
  loading: boolean
  register: (email: string, password: string, displayName: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  loginGoogle: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)