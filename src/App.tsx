import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LoginPage from './features/auth/pages/LoginPage'
import RegisterPage from './features/auth/pages/RegisterPage'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { Navbar } from './shared/components/Navbar'

function Home() {
  return <h1 className="p-4 text-2xl font-bold">Inicio (catálogo próximamente)</h1>
}

function AdminHome() {
  return <h1 className="p-4 text-2xl font-bold">Panel de administración</h1>
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/admin" element={<AdminHome />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}