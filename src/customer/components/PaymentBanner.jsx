import { useMemo } from 'react'
import Icon from './Icon'
import { formatCOP } from '../../shared/lib/format'

// Resultado al volver de Mercado Pago (?pago=aprobado|pendiente|rechazado). Si la URL trae la
// orden (external_reference), el banner sigue esa orden: confirma el pago en vivo o deja
// reintentarlo.
export default function PaymentBanner({ result, order, confirming, busy, onPay, onDismiss }) {
  const paid = order && order.status !== 'pending_payment'

  let tone, icon, title, text, action
  if (result === 'aprobado') {
    tone = 'ok'
    icon = paid ? 'check' : 'sparkle'
    title = '¡Gracias por tu compra!'
    if (paid) {
      text = `Pago confirmado. Tu ancheta ${order.anchetaName} ya está pagada; sigue cada paso en Mis compras.`
    } else if (confirming) {
      text = 'Estamos confirmando tu pago con Mercado Pago…'
    } else {
      text = 'Recibimos tu pago. Mercado Pago puede tardar unos minutos en confirmarlo; tu orden pasa a Pagada sola.'
    }
  } else if (result === 'pendiente') {
    tone = 'warn'
    icon = 'clock'
    title = 'Tu pago está en proceso'
    text = 'Tu pago quedó pendiente en Mercado Pago. La orden pasa a Pagada cuando se apruebe.'
  } else {
    tone = 'error'
    icon = 'alert'
    title = 'El pago no se completó'
    const retry = order?.status === 'pending_payment'
    text = retry
      ? `Tu ancheta ${order.anchetaName} sigue apartada. Puedes intentarlo de nuevo.`
      : 'Puedes intentarlo de nuevo desde Mis compras.'
    if (retry) {
      action = (
        <button type="button" className="bb-btn bb-btn-primary" disabled={busy} onClick={() => onPay(order)}>
          <Icon name="lock" size={16} />
          Reintentar pago · {formatCOP(order.total)}
        </button>
      )
    }
  }

  return (
    <section className={`bb-banner bb-banner-${tone}`} role="status" aria-live="polite">
      {result === 'aprobado' && <Confetti />}
      <span className="bb-banner-icon">
        {confirming && !paid ? <span className="bb-spinner" aria-hidden="true" /> : <Icon name={icon} size={22} />}
      </span>
      <div className="bb-banner-body">
        <h2>{title}</h2>
        <p>{text}</p>
        {action}
      </div>
      <button type="button" className="bb-icon-btn bb-banner-close" onClick={onDismiss} aria-label="Cerrar aviso">
        <Icon name="close" size={18} />
      </button>
    </section>
  )
}

const CONFETTI_COLORS = [
  'var(--color-rose)',
  'var(--color-gold)',
  'var(--color-beige)',
  'var(--color-coffee)',
]

// Confeti de CSS: cada pieza lleva su posición, giro, color y retraso en variables.
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        '--x': `${Math.random() * 100}%`,
        '--r': `${Math.random() * 720 - 360}deg`,
        '--d': `${Math.random() * 0.6}s`,
        '--s': `${0.7 + Math.random() * 0.6}`,
        '--c': CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      })),
    [],
  )
  return (
    <span className="bb-confetti" aria-hidden="true">
      {pieces.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </span>
  )
}
