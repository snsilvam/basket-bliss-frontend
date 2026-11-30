import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import AppShell from '../shared/components/AppShell'
import { authErrorMessage, useAuth } from '../shared/auth/AuthProvider'
import { firebaseConfigured } from '../shared/auth/firebase'

// Login con email/contraseña o Google. El mismo formulario sirve para crear cuenta.
export default function Login() {
  const { user, loading, signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!loading && user) return <Navigate to={location.state?.from || '/'} replace />

  async function attempt(fn) {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(authErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  function submit(e) {
    e.preventDefault()
    const action = mode === 'signin' ? signInWithEmail : signUpWithEmail
    attempt(() => action(form.email, form.password))
  }

  if (!firebaseConfigured) {
    return (
      <AppShell>
        <section className="card auth-card">
          <h2>Falta configurar Firebase</h2>
          <p className="muted">
            Crea el archivo <code>basket-bliss-frontend/.env.local</code> copiando <code>.env.example</code> con los
            datos de tu app web de Firebase y reinicia <code>npm run dev</code>.
          </p>
        </section>
      </AppShell>
    )
  }

  const isSignIn = mode === 'signin'

  return (
    <AppShell>
      <section className="card auth-card">
        <h2>{isSignIn ? 'Iniciar sesión' : 'Crear cuenta'}</h2>
        <button type="button" className="secondary" disabled={busy} onClick={() => attempt(signInWithGoogle)}>
          Continuar con Google
        </button>
        <p className="divider">o con tu email</p>
        <form className="form" onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              autoComplete={isSignIn ? 'current-password' : 'new-password'}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button disabled={busy}>{busy ? '…' : isSignIn ? 'Entrar' : 'Crear cuenta'}</button>
        </form>
        <button
          type="button"
          className="ghost"
          onClick={() => {
            setMode(isSignIn ? 'signup' : 'signin')
            setError('')
          }}
        >
          {isSignIn ? '¿No tienes cuenta? Crear una' : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
      </section>
    </AppShell>
  )
}
