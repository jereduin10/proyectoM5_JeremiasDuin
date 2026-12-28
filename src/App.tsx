import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import AdminLayout from './features/admin/layouts/AdminLayout'
import AdminOrdersPage from './features/admin/pages/AdminOrdersPage'
import AdminProductFormPage from './features/admin/pages/AdminProductFormPage'
import AdminProductsPage from './features/admin/pages/AdminProductsPage'
import LoginPage from './features/auth/pages/LoginPage'
import RegisterPage from './features/auth/pages/RegisterPage'
import CartPage from './features/cart/pages/CartPage'
import CatalogPage from './features/catalog/pages/CatalogPage'
import ProductDetailPage from './features/catalog/pages/ProductDetailPage'
import CheckoutPage from './features/orders/pages/CheckoutPage'
import OrderDetailPage from './features/orders/pages/OrderDetailPage'
import OrdersPage from './features/orders/pages/OrdersPage'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { Navbar } from './shared/components/Navbar'

// Oculta el Navbar de cliente dentro del panel admin
function ClientNavbar() {
  const { pathname } = useLocation()
  return pathname.startsWith('/admin') ? null : <Navbar />
}

export default function App() {
  return (
    <BrowserRouter>
      <ClientNavbar />
      <Routes>
        {/* Públicas */}
        <Route path="/" element={<CatalogPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Solo usuarios logueados */}
        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Route>

        {/* Solo admin */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminProductsPage />} />
            <Route path="products/new" element={<AdminProductFormPage />} />
            <Route path="products/:id/edit" element={<AdminProductFormPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}