import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import type { Role } from '../shared/types'

interface ProtectedRouteProps {
  allowedRole?: Role
}

export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) return <p className="p-4">Cargando...</p>
  if (!user) return <Navigate to="/login" replace />
  if (allowedRole && user.role !== allowedRole) return <Navigate to="/" replace />

  return <Outlet />
}