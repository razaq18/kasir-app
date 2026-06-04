import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LoginPage from './pages/auth/LoginPage.jsx'
import KasirDashboard      from './pages/kasir/KasirDashboard.jsx'
import OrderPage           from './pages/kasir/OrderPage.jsx'
import AdminDashboard    from './pages/admin/AdminDashboard.jsx'
import KasirPage         from './pages/admin/KasirPage.jsx'
import MenuPage          from './pages/admin/MenuPage.jsx'
import ReportsPage       from './pages/admin/ReportsPage.jsx'
import { Toaster } from 'react-hot-toast'

const A = (allowedRoles) => (C) => (
  <ProtectedRoute allowedRoles={allowedRoles}><C /></ProtectedRoute>
)
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/"       element={<Navigate to="/login" replace />} />
          <Route path="/login"  element={<LoginPage />} />

          {/* Kasir */}

          <Route path="/kasir"              element={A(['KASIR','ADMIN'])(KasirDashboard)} />

          <Route path="/kasir/order/:tableId" element={A(['KASIR','ADMIN'])(OrderPage)}       />

          <Route path="/admin"          element={A(['ADMIN'])(AdminDashboard)} />
          <Route path="/admin/kasir"    element={A(['ADMIN'])(KasirPage)}       />
          <Route path="/admin/menu"     element={A(['ADMIN'])(MenuPage)}        />
          <Route path="/admin/reports"  element={A(['ADMIN'])(ReportsPage)}     />

        </Routes>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </AuthProvider>
    </BrowserRouter>
  )
}