import { useCallback, useEffect, useState } from 'react'
import { customerApi } from '../api'
import { formatCOP, formatDate } from '../../shared/lib/format'
import { useAction } from '../../shared/hooks/useAction'
import AnchetaCard from '../../shared/components/AnchetaCard'
import OrderStatusBadge from '../../shared/components/OrderStatusBadge'

// Flujo 4: ver anchetas en venta. Flujo 5: comprar una ancheta (sin pasarela de pagos).
export default function Shop({ merchant, customerId }) {
  const merchantId = merchant.id
  const [anchetas, setAnchetas] = useState([])
  const [orders, setOrders] = useState([])
  const [quantities, setQuantities] = useState({})
  const [notice, setNotice] = useState('')
  const [loadError, setLoadError] = useState('')
  const { busy, error, run } = useAction()

  const loadAnchetas = useCallback(async () => {
    setAnchetas(await customerApi.listAnchetas(merchantId))
  }, [merchantId])

  const loadOrders = useCallback(async () => {
    setOrders(await customerApi.listOrders(merchantId, customerId))
  }, [merchantId, customerId])

  useEffect(() => {
    Promise.all([loadAnchetas(), loadOrders()]).catch((e) => setLoadError(e.message))
  }, [loadAnchetas, loadOrders])

  async function buy(ancheta) {
    setNotice('')
    const quantity = Number(quantities[ancheta.id] || 1)
    const order = await run(() => customerApi.createOrder(merchantId, customerId, { anchetaId: ancheta.id, quantity }))
    if (order) {
      setNotice(`Orden creada: ${order.quantity} × ${order.anchetaName} por ${formatCOP(order.total)}.`)
      setQuantities({ ...quantities, [ancheta.id]: 1 })
      await Promise.all([loadAnchetas(), loadOrders()]).catch((e) => setLoadError(e.message))
    }
  }

  return (
    <>
      <section className="card shop-bar">
        <div>
          <h2>Tienda de {merchant.name}</h2>
          <p className="muted">Anchetas en venta con su disponibilidad según el stock de los productos.</p>
        </div>
      </section>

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
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
