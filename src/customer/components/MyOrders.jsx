import { useState } from 'react'
import Icon from './Icon'
import { AnchetaArt } from './Artwork'
import { ORDER_FLOW, formatCOP, formatDate, orderStatusLabel } from '../../shared/lib/format'

// Lo que pasa después de pagar, con el ícono de cada etapa. Pendiente de pago no es una etapa
// del seguimiento: esa orden muestra el botón para pagar.
const TRACK = [
  { status: 'paid', icon: 'card' },
  { status: 'in_progress', icon: 'box' },
  { status: 'in_transit', icon: 'truck' },
  { status: 'delivered', icon: 'home' },
]

const dayFormat = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' })

// Mis compras: el customer sigue cada orden, paga las pendientes y vuelve a comprar.
export default function MyOrders({ orders, anchetasById, busy, highlightId, onPay, onReorder, onExplore }) {
  const active = orders.filter((o) => o.status !== 'delivered')
  const delivered = orders.filter((o) => o.status === 'delivered')
  const [tab, setTab] = useState(active.length > 0 || delivered.length === 0 ? 'active' : 'delivered')
  const list = tab === 'active' ? active : delivered

  return (
    <section id="mis-compras" className="bb-orders" aria-labelledby="bb-orders-title">
      <header className="bb-section-head">
        <div>
          <p className="bb-eyebrow">Tu historial</p>
          <h2 id="bb-orders-title" className="bb-section-title">
            Mis compras
          </h2>
        </div>
        {orders.length > 0 && (
          <div className="bb-segmented" role="tablist" aria-label="Filtrar compras">
            <button type="button" role="tab" aria-selected={tab === 'active'} onClick={() => setTab('active')}>
              En curso <span>{active.length}</span>
            </button>
            <button type="button" role="tab" aria-selected={tab === 'delivered'} onClick={() => setTab('delivered')}>
              Entregadas <span>{delivered.length}</span>
            </button>
          </div>
        )}
      </header>

      {orders.length === 0 ? (
        <div className="bb-empty">
          <span className="bb-empty-icon">
            <Icon name="gift" size={32} strokeWidth={1.5} />
          </span>
          <h3>Todavía no tienes compras</h3>
          <p>Cuando compres una ancheta, aquí verás cada paso hasta que llegue.</p>
          <button type="button" className="bb-btn bb-btn-primary" onClick={onExplore}>
            Ver anchetas
          </button>
        </div>
      ) : list.length === 0 ? (
        <p className="bb-orders-none">
          {tab === 'active' ? 'No tienes compras en curso.' : 'Todavía no tienes compras entregadas.'}
        </p>
      ) : (
        <ul className="bb-order-list">
          {list.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              ancheta={anchetasById[o.anchetaId]}
              busy={busy}
              highlight={o.id === highlightId}
              onPay={onPay}
              onReorder={onReorder}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function OrderCard({ order, ancheta, busy, highlight, onPay, onReorder }) {
  const cover = ancheta?.images?.[0]?.url
  const pending = order.status === 'pending_payment'
  const inFlow = ORDER_FLOW.includes(order.status)
  const canReorder = order.status === 'delivered' && ancheta && ancheta.available > 0

  return (
    <li className={highlight ? 'bb-order is-highlight' : 'bb-order'}>
      <div className="bb-order-thumb">
        {cover ? <img src={cover} alt="" loading="lazy" decoding="async" /> : <AnchetaArt name={order.anchetaName} />}
      </div>

      <div className="bb-order-main">
        <div className="bb-order-head">
          <h3>{order.anchetaName}</h3>
          <StatusPill status={order.status} />
        </div>
        <p className="bb-order-meta">
          {order.quantity} × {formatCOP(order.unitPrice || order.total / order.quantity)} · Pedida el{' '}
          {formatDate(order.createdAt)}
        </p>

        {order.giftMessage && (
          <blockquote className="bb-order-gift">
            <Icon name="pen" size={14} />
            <span>{order.giftMessage}</span>
          </blockquote>
        )}

        {pending ? (
          <div className="bb-order-pay">
            <p>
              <Icon name="clock" size={16} />
              Tu ancheta está apartada. Completa el pago para que la tienda empiece a prepararla.
            </p>
            <button type="button" className="bb-btn bb-btn-primary" disabled={busy} onClick={() => onPay(order)}>
              <Icon name="lock" size={16} />
              Pagar {formatCOP(order.total)}
            </button>
          </div>
        ) : (
          inFlow && <Tracker order={order} />
        )}

        {canReorder && (
          <button type="button" className="bb-btn bb-btn-soft bb-btn-sm" onClick={() => onReorder(ancheta)}>
            <Icon name="repeat" size={16} />
            Comprar de nuevo
          </button>
        )}
      </div>

      <div className="bb-order-total">
        <span>Total</span>
        <strong>{formatCOP(order.total)}</strong>
      </div>
    </li>
  )
}

const PILL_TONE = { pending_payment: 'warn', delivered: 'ok' }

function StatusPill({ status }) {
  const tone = ORDER_FLOW.includes(status) ? (PILL_TONE[status] ?? 'info') : 'neutral'
  return <span className={`bb-pill bb-pill-${tone}`}>{orderStatusLabel(status)}</span>
}

// Seguimiento: cada etapa alcanzada muestra cuándo pasó, según el historial de la orden.
function Tracker({ order }) {
  const reached = ORDER_FLOW.indexOf(order.status)
  const at = (status) => order.history?.findLast((h) => h.status === status)?.at
  const current = TRACK.findIndex((t) => t.status === order.status)
  const progress = current <= 0 ? 0 : current / (TRACK.length - 1)

  return (
    <ol className="bb-tracker" style={{ '--progress': progress }} aria-label="Seguimiento de la compra">
      {TRACK.map((t, i) => {
        const done = ORDER_FLOW.indexOf(t.status) <= reached
        const date = done && at(t.status)
        return (
          <li key={t.status} className={done ? (i === current ? 'is-current' : 'is-done') : undefined}>
            <span className="bb-tracker-dot">
              <Icon name={t.icon} size={16} />
            </span>
            <span className="bb-tracker-label">{orderStatusLabel(t.status)}</span>
            {date && <span className="bb-tracker-date">{dayFormat.format(new Date(date))}</span>}
          </li>
        )
      })}
    </ol>
  )
}
