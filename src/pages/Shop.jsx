import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { ORDER_STATUS, formatCOP, formatDate, useAction } from '../lib'
import AnchetaCard from '../components/AnchetaCard'

// Flujo 4: ver anchetas en venta. Flujo 5: comprar una ancheta (sin pasarela de pagos).
export default function Shop({ merchant }) {
  const merchantId = merchant.id
  const [customers, setCustomers] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [anchetas, setAnchetas] = useState([])
  const [orders, setOrders] = useState([])
  const [quantities, setQuantities] = useState({})
  const [notice, setNotice] = useState('')
  const [loadError, setLoadError] = useState('')
  const { busy, error, run } = useAction()

  const loadAnchetas = useCallback(async () => {
    setAnchetas(await api.listAnchetas(merchantId))
  }, [merchantId])

  const loadOrders = useCallback(async () => {
    setOrders(customerId ? await api.listOrders(merchantId, customerId) : [])
  }, [merchantId, customerId])

  useEffect(() => {
    Promise.all([api.listCustomers(merchantId), loadAnchetas()])
      .then(([list]) => {
        setCustomers(list)
        setCustomerId((current) => current || list[0]?.id || '')
      })
      .catch((e) => setLoadError(e.message))
  }, [merchantId, loadAnchetas])

  useEffect(() => {
    loadOrders().catch((e) => setLoadError(e.message))
  }, [loadOrders])

  async function buy(ancheta) {
    setNotice('')
    const quantity = Number(quantities[ancheta.id] || 1)
    const order = await run(() => api.createOrder(merchantId, customerId, { anchetaId: ancheta.id, quantity }))
    if (order) {
      setNotice(`Orden creada: ${order.quantity} × ${order.anchetaName} por ${formatCOP(order.total)}.`)
      setQuantities({ ...quantities, [ancheta.id]: 1 })
      await Promise.all([loadAnchetas(), loadOrders()]).catch((e) => setLoadError(e.message))
    }
  }

  const customer = customers.find((c) => c.id === customerId)

  return (
    <>
      <section className="card shop-bar">
        <div>
          <h2>Tienda de {merchant.name}</h2>
          <p className="muted">Anchetas en venta con su disponibilidad según el stock de los productos.</p>
        </div>
        <label>
          Comprar como
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} disabled={!customers.length}>
            {customers.length === 0 && <option value="">Registra un customer primero</option>}
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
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
                <button disabled={busy || !customerId || a.available === 0} onClick={() => buy(a)}>
                  Comprar
                </button>
              </div>
            </AnchetaCard>
          ))}
        </div>
      )}

      {customer && (
        <section className="card">
          <h2>Compras de {customer.name}</h2>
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
                      <span className="badge pending">{ORDER_STATUS[o.status] ?? o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </>
  )
}
