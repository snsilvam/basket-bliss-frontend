import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { customerApi } from '../api'
import { useAction } from '../../shared/hooks/useAction'
import { useAuth } from '../../shared/auth/AuthProvider'

// El customer abre el enlace del merchant (/c/invitacion/:token), ya con sesión, y lo acepta.
// El backend lo registra como customer de esa tienda y le asigna el rol.
export default function AcceptInvitation() {
  const { token } = useParams()
  const { user, role, refreshClaims } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user.displayName || '')
  const { busy, error, run } = useAction()

  async function submit(e) {
    e.preventDefault()
    const ok = await run(async () => {
      await customerApi.acceptInvitation(token, { name })
      await refreshClaims()
      return true
    })
    if (ok) navigate('/c/shop', { replace: true })
  }

  return (
    <section className="card auth-card">
      <h2>Te invitaron a una tienda</h2>
      <p className="muted">
        Entrarás como <strong>{user.email}</strong>.
      </p>
      {role === 'merchant' && (
        <p className="notice">Esta cuenta es de merchant. Para aceptar la invitación, sal e inicia sesión con otra cuenta.</p>
      )}
      <form className="form" onSubmit={submit}>
        <label>
          Tu nombre
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? 'Aceptando…' : 'Aceptar invitación'}</button>
      </form>
    </section>
  )
}
