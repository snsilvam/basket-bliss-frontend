import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { customerApi } from '../api'
import { formatCOP, formatDate } from '../../shared/lib/format'
import { useAction } from '../../shared/hooks/useAction'
import AnchetaCard from '../../shared/components/AnchetaCard'
import OrderStatusBadge from '../../shared/components/OrderStatusBadge'

// Lo que ve el customer al volver de Mercado Pago (?pago= en las URLs de regreso del checkout).
const PAYMENT_RESULT = {
  aprobado: { className: 'notice', text: 'Recibimos tu pago. En unos segundos la orden pasa a Pagada.' },
  pendiente: {
    className: 'notice',
    text: 'Tu pago quedó pendiente en Mercado Pago. La orden pasa a Pagada cuando se apruebe.',
  },
  rechazado: { className: 'error', text: 'El pago no se completó. Puedes intentarlo de nuevo con «Pagar» en Mis compras.' },
}

// Flujo 4: ver anchetas en venta. Flujo 5: comprar una ancheta y pagarla en Mercado Pago.
export default function Shop({ merchant, customerId }) {
  const merchantId = merchant.id
  const [anchetas, setAnchetas] = useState([])
  const [orders, setOrders] = useState([])
  const [quantities, setQuantities] = useState({})
  const [notice, setNotice] = useState('')
  const [loadError, setLoadError] = useState('')
  const { busy, error, run } = useAction()
  const [searchParams] = useSearchParams()
  const paymentResult = PAYMENT_RESULT[searchParams.get('pago')]

  const loadAnchetas = useCallback(async () => {
    setAnchetas(await customerApi.listAnchetas(merchantId))
  }, [merchantId])

  const loadOrders = useCallback(async () => {
    setOrders(await customerApi.listOrders(merchantId, customerId))
  }, [merchantId, customerId])

  useEffect(() => {
    Promise.all([loadAnchetas(), loadOrders()]).catch((e) => setLoadError(e.message))
  }, [loadAnchetas, loadOrders])

  // Mercado Pago avisa al backend (webhook) por su lado y puede tardar un poco más que el
  // regreso del customer: se vuelven a pedir las compras unos segundos después.
  useEffect(() => {
    if (!paymentResult) return
    const timer = setTimeout(() => loadOrders().catch((e) => setLoadError(e.message)), 5000)
    return () => clearTimeout(timer)
  }, [paymentResult, loadOrders])

  // Lleva al customer a pagar la orden en Mercado Pago. Devuelve false si no se pudo.
  async function pay(order) {
    const checkout = await run(() => customerApi.checkout(merchantId, customerId, order.id))
    if (!checkout) return false
    setNotice('Te llevamos a Mercado Pago para pagar…')
    window.location.assign(checkout.url)
    return true
  }

  async function buy(ancheta) {
    setNotice('')
    const quantity = Number(quantities[ancheta.id] || 1)
    const order = await run(() => customerApi.createOrder(merchantId, customerId, { anchetaId: ancheta.id, quantity }))
    if (!order) return
    setQuantities({ ...quantities, [ancheta.id]: 1 })
    if (await pay(order)) return

    // La orden ya existe, pero no se pudo abrir el pago: queda en Mis compras para pagarla después.
    setNotice(`Orden creada: ${order.quantity} × ${order.anchetaName} por ${formatCOP(order.total)}. Puedes pagarla desde Mis compras.`)
    await Promise.all([loadAnchetas(), loadOrders()]).catch((e) => setLoadError(e.message))
  }

  return (
    <>
      <section className="card shop-bar">
        <div>
          <h2>Tienda de {merchant.name}</h2>
          <p className="muted">Anchetas en venta con su disponibilidad según el stock de los productos.</p>
        </div>
      </section>

      {paymentResult && <p className={paymentResult.className}>{paymentResult.text}</p>}
      {loadError && <p className="error">{loadError}</p>}
      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}

      {anchetas.length === 0 ? (
        <p className="muted">Este merchant todavía no tiene anchetas.</p>
      ) : (
        <div className="ancheta-grid">
          {anchetas.map((a) => (
            <AnchetaCard key={a.id} ancheta={a}>
              <div className="buy">
                <input
                  type="number"
                  min="1"
                  max={Math.max(a.available, 1)}
                  aria-label={`Cantidad de ${a.name}`}
                  value={quantities[a.id] ?? 1}
                  onChange={(e) => setQuantities({ ...quantities, [a.id]: e.target.value })}
                  disabled={a.available === 0}
                />
                <button disabled={busy || a.available === 0} onClick={() => buy(a)}>
                  Comprar
                </button>
              </div>
            </AnchetaCard>
          ))}
        </div>
      )}

      <section className="card">
        <h2>Mis compras</h2>
        {orders.length === 0 ? (
          <p className="muted">Sin compras todavía.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Ancheta</th>
                <th className="num">Cant.</th>
                <th className="num">Total</th>
                <th>Estado</th>
                <th>Pago</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{o.anchetaName}</td>
                  <td className="num">{o.quantity}</td>
                  <td className="num">{formatCOP(o.total)}</td>
                  <td>
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td>
                    {o.status === 'pending_payment' && (
                      <button className="secondary" disabled={busy} onClick={() => pay(o)}>
                        Pagar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
