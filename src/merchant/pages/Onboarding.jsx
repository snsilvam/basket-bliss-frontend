import { useState } from 'react'
import { merchantApi } from '../api'
import { useAction } from '../../shared/hooks/useAction'
import { useAuth } from '../../shared/auth/AuthProvider'

// Flujo 1: el usuario con sesión registra su tienda. El backend le asigna el rol merchant;
// al refrescar los claims, MerchantApp muestra el panel.
export default function Onboarding() {
  const { user, refreshClaims } = useAuth()
  const [name, setName] = useState('')
  const { busy, error, run } = useAction()

  function submit(e) {
    e.preventDefault()
    run(async () => {
      await merchantApi.createMerchant({ name })
      await refreshClaims()
    })
  }

  return (
    <section className="card auth-card">
      <h2>Registra tu tienda</h2>
      <p className="muted">
        La tienda quedará a nombre de <strong>{user.email}</strong>. Después podrás invitar a tus customers.
      </p>
      <form className="form" onSubmit={submit}>
        <label>
          Nombre del negocio
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? 'Registrando…' : 'Registrar tienda'}</button>
      </form>
    </section>
  )
}
