import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded px-3 py-2 text-sm ${isActive ? 'bg-gray-700 text-white' : 'text-gray-300'}`

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex flex-wrap items-center gap-2 bg-gray-800 p-3 md:w-56 md:flex-col md:items-stretch md:justify-start">
        <p className="mr-auto font-bold text-white md:mb-4 md:mr-0">Panel Admin</p>
        <NavLink to="/admin" end className={linkClass}>
          Productos
        </NavLink>
        <NavLink to="/admin/orders" className={linkClass}>
          Órdenes
        </NavLink>
        <NavLink to="/" className={linkClass}>
          Ver tienda
        </NavLink>
        <button onClick={handleLogout} className="px-3 py-2 text-left text-sm text-gray-300">
          Salir ({user?.displayName || user?.email})
        </button>
      </aside>
      <main className="flex-1 bg-gray-50 p-4">
        <Outlet />
      </main>
    </div>
  )
}