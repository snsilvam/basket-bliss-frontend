import { Navigate, useLocation } from 'react-router'
import { useAuth } from './AuthProvider'

// RequireAuth manda al login a quien no tenga sesión, y luego lo devuelve a donde iba.
export default function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p className="app muted">Cargando…</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}
