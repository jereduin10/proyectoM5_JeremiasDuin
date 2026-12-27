import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LoginPage from './features/auth/pages/LoginPage'
import RegisterPage from './features/auth/pages/RegisterPage'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { Navbar } from './shared/components/Navbar'
import CatalogPage from './features/catalog/pages/CatalogPage'
import ProductDetailPage from './features/catalog/pages/ProductDetailPage'
import CartPage from './features/cart/pages/CartPage'
import CheckoutPage from './features/orders/pages/CheckoutPage'
import OrderDetailPage from './features/orders/pages/OrderDetailPage'
import OrdersPage from './features/orders/pages/OrdersPage'


function AdminHome() {
  return <h1 className="p-4 text-2xl font-bold">Panel de administración</h1>
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/admin" element={<AdminHome />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}