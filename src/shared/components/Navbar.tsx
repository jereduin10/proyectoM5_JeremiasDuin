import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useCart } from '../../features/cart/hooks/useCart'


export function Navbar() {
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="flex items-center justify-between bg-gray-900 px-4 py-3 text-white">
      <Link to="/" className="font-bold">
        Patagonix Shop
      </Link>
      <div className="flex items-center gap-4 text-sm">
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user && <Link to="/cart">Carrito ({itemCount})</Link>}
        {user && <Link to="/orders">Mis órdenes</Link>}
        {user ? (
          <>
            <span>{user.displayName || user.email}</span>
            <button onClick={handleLogout}>Salir</button>
          </>
        ) : (
          <Link to="/login">Ingresar</Link>
        )}
      </div>
    </nav>
  )
}