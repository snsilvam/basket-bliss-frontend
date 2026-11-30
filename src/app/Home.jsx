import { Link, Navigate } from 'react-router'
import AppShell from '../shared/components/AppShell'
import { useAuth } from '../shared/auth/AuthProvider'

// Inicio: el rol del usuario decide a qué área entra.
// Sin rol todavía, puede registrar su tienda o abrir la invitación de una.
export default function Home() {
  const { role } = useAuth()

  if (role === 'merchant') return <Navigate to="/m" replace />
  if (role === 'customer') return <Navigate to="/c" replace />

  return (
    <AppShell>
      <div className="grid two">
        <Link to="/m/registro" className="card area-card">
          <h2>Registrar mi tienda</h2>
          <p className="muted">Crea tu tienda, arma anchetas e invita a tus customers.</p>
        </Link>
        <section className="card">
          <h2>¿Te invitó una tienda?</h2>
          <p className="muted">
            Abre el enlace de invitación que te envió el merchant. Al aceptarlo quedarás como customer de esa tienda.
          </p>
        </section>
      </div>
    </AppShell>
  )
}
