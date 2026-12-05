import { useEffect } from 'react'
import Icon from './Icon'

// Aviso flotante que se va solo. tone: ok | warn | error.
export function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(onDone, toast.tone === 'error' ? 9000 : 6000)
    return () => clearTimeout(t)
  }, [toast, onDone])

  return (
    <div className="bb-toast-region" role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className={`bb-toast bb-toast-${toast.tone}`}>
          <Icon name={toast.tone === 'ok' ? 'check' : 'alert'} size={18} />
          <span>{toast.text}</span>
          <button type="button" className="bb-icon-btn" onClick={onDone} aria-label="Cerrar aviso">
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

// Cubre la página mientras el navegador va a Mercado Pago, para que no parezca congelada.
export function RedirectOverlay() {
  return (
    <div className="bb-redirect" role="alert" aria-busy="true">
      <div className="bb-redirect-card">
        <span className="bb-spinner bb-spinner-lg" aria-hidden="true" />
        <strong>Te llevamos a Mercado Pago…</strong>
        <span>Allí pagas de forma segura y luego vuelves a la tienda.</span>
      </div>
    </div>
  )
}

// Esqueleto con brillo mientras cargan las anchetas.
export function GridSkeleton({ count = 6 }) {
  return (
    <div className="bb-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="bb-card bb-skeleton">
          <div className="bb-card-media bb-shimmer" />
          <div className="bb-card-body">
            <span className="bb-shimmer bb-line w40" />
            <span className="bb-shimmer bb-line w80 tall" />
            <span className="bb-shimmer bb-line w90" />
            <span className="bb-shimmer bb-line w60" />
          </div>
        </div>
      ))}
    </div>
  )
}

// Esqueleto de toda la Tienda mientras llega el merchant.
export function ShopSkeleton() {
  return (
    <div className="bb-shop" aria-busy="true" aria-label="Cargando la tienda">
      <div className="bb-hero bb-hero-skeleton bb-shimmer" />
      <GridSkeleton />
    </div>
  )
}
