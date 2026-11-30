import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from '../shared/auth/AuthProvider'
import RequireAuth from '../shared/auth/RequireAuth'
import Home from './Home'
import Login from './Login'

// Cada área se carga aparte: el customer nunca descarga el código del panel del merchant.
const MerchantApp = lazy(() => import('../merchant/MerchantApp'))
const CustomerApp = lazy(() => import('../customer/CustomerApp'))

const protect = (element) => <RequireAuth>{element}</RequireAuth>

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<p className="app muted">Cargando…</p>}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={protect(<Home />)} />
            <Route path="/m/*" element={protect(<MerchantApp />)} />
            <Route path="/c/*" element={protect(<CustomerApp />)} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
