import { Link } from 'react-router'
import { useAuth } from '../auth/AuthProvider'

// AppShell es el marco común de las dos áreas: marca, acciones a la derecha, pestañas y contenido.
// className permite a un área dar su propio estilo al marco (la Tienda usa "shop-app").
export default function AppShell({ area, actions, nav, className, children }) {
  const { user, signOut } = useAuth()

  return (
    <div className={className ? `app ${className}` : 'app'}>
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>Basket <em>Bliss</em></span>
          {area && <span className="area-tag">{area}</span>}
        </Link>
        <div className="topbar-actions">
          {actions}
          {user && (
            <span className="session">
              <span className="muted">{user.email}</span>
              <button type="button" className="ghost" onClick={signOut}>
                Salir
              </button>
            </span>
          )}
        </div>
      </header>
      {nav && <nav className="tabs">{nav}</nav>}
      <main className="content">{children}</main>
    </div>
  )
}
