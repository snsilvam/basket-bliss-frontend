import { useCallback, useEffect, useState } from 'react'
import { merchantApi } from '../api'
import { useAction } from '../../shared/hooks/useAction'
import { formatDate } from '../../shared/lib/format'

// Flujo 3: el merchant invita customers con un enlace de un solo uso y ve quién ya se unió.
export default function Customers({ merchantId }) {
  const [customers, setCustomers] = useState([])
  const [loadError, setLoadError] = useState('')
  const [invite, setInvite] = useState(null)
  const [copied, setCopied] = useState(false)
  const { busy, error, run } = useAction()

  const load = useCallback(async () => {
    try {
      setCustomers(await merchantApi.listCustomers(merchantId))
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
    }
  }, [merchantId])

  useEffect(() => {
    load()
  }, [load])

  async function createInvite() {
    setCopied(false)
    const inv = await run(() => merchantApi.createInvitation(merchantId))
    if (inv) {
      setInvite({ link: `${window.location.origin}/c/invitacion/${inv.token}`, expiresAt: inv.expiresAt })
    }
  }

  function copy() {
    navigator.clipboard
      ?.writeText(invite.link)
      .then(() => setCopied(true))
      .catch(() => setCopied(false))
  }

  return (
    <div className="grid two">
      <section className="card">
        <h2>Invitar customer</h2>
        <p className="muted">
          Crea un enlace de un solo uso y envíaselo a tu customer. Al abrirlo inicia sesión y queda ligado a tu tienda.
        </p>
        <div className="form">
          <button onClick={createInvite} disabled={busy}>
            {busy ? 'Creando…' : invite ? 'Crear otro enlace' : 'Crear enlace de invitación'}
          </button>
          {error && <p className="error">{error}</p>}
          {invite && (
            <>
              <div className="item-row">
                <input readOnly value={invite.link} aria-label="Enlace de invitación" onFocus={(e) => e.target.select()} />
                <button type="button" className="secondary" onClick={copy}>
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
              <p className="muted">Vence el {formatDate(invite.expiresAt)}. Sirve para una sola persona.</p>
            </>
          )}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Customers</h2>
          <button type="button" className="ghost" onClick={load}>
            Actualizar
          </button>
        </div>
        {loadError && <p className="error">{loadError}</p>}
        {customers.length === 0 ? (
          <p className="muted">Todavía nadie ha aceptado una invitación.</p>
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
