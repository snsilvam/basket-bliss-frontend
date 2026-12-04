import { useCallback, useEffect, useState } from 'react'
import { merchantApi } from '../api'
import { ORDER_FLOW, formatCOP, formatDate, orderStatusLabel } from '../../shared/lib/format'
import OrderStatusBadge from '../../shared/components/OrderStatusBadge'

// Flujo 6: el merchant ve las órdenes de todos sus customers y mueve cada una a mano por
// su ciclo de vida. El customer solo ve el estado en "Mis compras".

// Texto del botón para avanzar desde cada estado.
const NEXT_ACTION = {
  pending_payment: 'Marcar pagada',
  paid: 'Marcar en progreso',
  in_progress: 'Marcar en camino',
  in_transit: 'Marcar entregada',
}

export default function Orders({ merchantId }) {
  const [orders, setOrders] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [filter, setFilter] = useState('all')
  const [saving, setSaving] = useState('')
  const [failed, setFailed] = useState(null) // { id, message } del último cambio que falló

  const load = useCallback(async () => {
    try {
      setOrders(await merchantApi.listOrders(merchantId))
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
    }
  }, [merchantId])

  useEffect(() => {
    load()
  }, [load])

  async function move(order, status) {
    setSaving(order.id)
    setFailed(null)
    try {
      const updated = await merchantApi.updateOrderStatus(merchantId, order.id, status)
      setOrders((list) => list.map((o) => (o.id === updated.id ? updated : o)))
    } catch (e) {
      setFailed({ id: order.id, message: e.message })
    } finally {
      setSaving('')
    }
  }

  const list = orders ?? []
  const count = (status) => list.filter((o) => o.status === status).length
  const visible = filter === 'all' ? list : list.filter((o) => o.status === filter)

  return (
    <section className="card">
      <div className="card-head">
        <h2>Órdenes</h2>
        <button type="button" className="ghost" onClick={load}>
          Actualizar
        </button>
      </div>
      <p className="muted">
        Cuando un customer paga en Mercado Pago, la orden pasa sola a Pagada. Desde ahí, cambia el estado a mano a
        medida que avanza cada orden. Si te equivocas, regrésala un paso. Tus customers ven el estado en sus compras.
      </p>

      <div className="chips" role="group" aria-label="Filtrar por estado">
        <Chip active={filter === 'all'} onClick={() => setFilter('all')} label="Todas" count={list.length} />
        {ORDER_FLOW.map((s) => (
          <Chip key={s} active={filter === s} onClick={() => setFilter(s)} label={orderStatusLabel(s)} count={count(s)} />
        ))}
      </div>

      {loadError && <p className="error">{loadError}</p>}

      {orders === null ? (
        !loadError && <p className="muted">Cargando órdenes…</p>
      ) : visible.length === 0 ? (
        <p className="muted">
          {filter === 'all'
            ? 'Todavía no hay órdenes. Aparecen aquí cuando un customer compra una ancheta.'
            : `No hay órdenes en «${orderStatusLabel(filter)}».`}
        </p>
      ) : (
        <ul className="orders">
          {visible.map((o) => (
            <OrderRow
              key={o.id}
              order={o}
              busy={saving === o.id}
              error={failed?.id === o.id ? failed.message : ''}
              onMove={(status) => move(o, status)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function Chip({ active, onClick, label, count }) {
  return (
    <button type="button" className={active ? 'chip active' : 'chip'} aria-pressed={active} onClick={onClick}>
      {label} <span className="count">{count}</span>
    </button>
  )
}

function OrderRow({ order, busy, error, onMove }) {
  const step = ORDER_FLOW.indexOf(order.status)
  const next = step >= 0 ? ORDER_FLOW[step + 1] : undefined
  const prev = step > 0 ? ORDER_FLOW[step - 1] : undefined

  return (
    <li className="order">
      <div className="order-main">
        <div className="order-title">
          <strong>
            {order.quantity} × {order.anchetaName}
          </strong>
          <span className="price">{formatCOP(order.total)}</span>
        </div>
        <span className="muted">
          {order.customerName || order.customerId}
          {order.customerEmail && ` · ${order.customerEmail}`}
        </span>
        <span className="muted">Comprada el {formatDate(order.createdAt)}</span>
        {order.paymentId && <span className="muted">Pagada en Mercado Pago · pago {order.paymentId}</span>}
        {order.giftMessage && (
          <blockquote className="gift-message">
            <span className="muted">Dedicatoria para la tarjeta</span>
            {order.giftMessage}
          </blockquote>
        )}
      </div>

      <div className="order-side">
        <div className="order-status">
          <OrderStatusBadge status={order.status} />
          <ol className={next ? 'steps' : 'steps complete'} aria-hidden="true">
            {ORDER_FLOW.map((s, i) => (
              <li key={s} className={i <= step ? 'done' : undefined} />
            ))}
          </ol>
        </div>
        <div className="order-actions">
          {step < 0 ? (
            // Estado fuera del flujo (editado a mano): se corrige eligiendo cualquiera.
            <select
              aria-label="Corregir estado"
              value=""
              disabled={busy}
              onChange={(e) => e.target.value && onMove(e.target.value)}
            >
              <option value="">Corregir estado…</option>
              {ORDER_FLOW.map((s) => (
                <option key={s} value={s}>
                  {orderStatusLabel(s)}
                </option>
              ))}
            </select>
          ) : (
            <>
              {prev && (
                <button
                  type="button"
                  className="ghost"
                  disabled={busy}
                  onClick={() => onMove(prev)}
                  title={`Regresar a ${orderStatusLabel(prev)}`}
                  aria-label={`Regresar a ${orderStatusLabel(prev)}`}
                >
                  ↩ {orderStatusLabel(prev)}
                </button>
              )}
              {next && (
                <button type="button" disabled={busy} onClick={() => onMove(next)}>
                  {busy ? 'Guardando…' : NEXT_ACTION[order.status]}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {order.history?.length > 0 && (
        <details className="history">
          <summary>Historial ({order.history.length})</summary>
          <ol>
            {order.history.map((h, i) => (
              <li key={i}>
                {orderStatusLabel(h.status)} <span className="muted">· {formatDate(h.at)}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </li>
  )
}
