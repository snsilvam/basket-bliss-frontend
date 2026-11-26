import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { useAction } from '../lib'

const EMPTY = { name: '', email: '' }

// Flujo 3: registrar customers del merchant.
export default function Customers({ merchantId }) {
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState(EMPTY)
  const { busy, error, run } = useAction()
  const [loadError, setLoadError] = useState('')

  const load = useCallback(async () => {
    try {
      setCustomers(await api.listCustomers(merchantId))
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
    }
  }, [merchantId])

  useEffect(() => {
    load()
  }, [load])

  async function submit(e) {
    e.preventDefault()
    const created = await run(() => api.createCustomer(merchantId, form))
    if (created) {
      setForm(EMPTY)
      load()
    }
  }

  return (
    <div className="grid two">
      <section className="card">
        <h2>Registrar customer</h2>
        <p className="muted">La persona que compra anchetas en esta tienda.</p>
        <form className="form" onSubmit={submit}>
          <label>
            Nombre
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button disabled={busy}>{busy ? 'Guardando…' : 'Registrar customer'}</button>
        </form>
      </section>

      <section className="card">
        <h2>Customers</h2>
        {loadError && <p className="error">{loadError}</p>}
        {customers.length === 0 ? (
          <p className="muted">Todavía no hay customers.</p>
        ) : (
          <ul className="list">
            {customers.map((c) => (
              <li key={c.id}>
                <div>
                  <strong>{c.name}</strong>
                  <span className="muted">{c.email}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
