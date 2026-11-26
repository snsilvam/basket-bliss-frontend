import { useState } from 'react'
import { api } from '../api'
import { useAction } from '../lib'

const EMPTY = { name: '', email: '' }

// Flujo 1: registrar el merchant (onboarding).
export default function Onboarding({ merchants, currentId, onCreated, onSelect }) {
  const [form, setForm] = useState(EMPTY)
  const { busy, error, run } = useAction()

  async function submit(e) {
    e.preventDefault()
    const merchant = await run(() => api.createMerchant(form))
    if (merchant) {
      setForm(EMPTY)
      onCreated(merchant)
    }
  }

  return (
    <div className="grid two">
      <section className="card">
        <h2>Registrar merchant</h2>
        <p className="muted">La tienda que arma y vende anchetas.</p>
        <form className="form" onSubmit={submit}>
          <label>
            Nombre del negocio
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
          <button disabled={busy}>{busy ? 'Guardando…' : 'Registrar merchant'}</button>
        </form>
      </section>

      <section className="card">
        <h2>Merchants registrados</h2>
        {merchants.length === 0 ? (
          <p className="muted">Todavía no hay merchants.</p>
        ) : (
          <ul className="list">
            {merchants.map((m) => (
              <li key={m.id}>
                <div>
                  <strong>{m.name}</strong>
                  <span className="muted">{m.email}</span>
                </div>
                <button className="secondary" disabled={m.id === currentId} onClick={() => onSelect(m.id)}>
                  {m.id === currentId ? 'Activo' : 'Entrar'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
