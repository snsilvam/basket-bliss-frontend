import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { auth } from './firebase'

const AuthContext = createContext(null)

const SIGNED_OUT = { user: null, role: '', merchantId: '' }

// Lee el rol de los custom claims del ID token. Los asigna el backend al registrar
// un merchant o al aceptar una invitación. force=true pide un token nuevo a Firebase.
async function readSession(user, force = false) {
  if (!user) return SIGNED_OUT
  try {
    const { claims } = await user.getIdTokenResult(force)
    return { user, role: claims.role || '', merchantId: claims.merchantId || '' }
  } catch {
    return { user, role: '', merchantId: '' }
  }
}

// AuthProvider expone el usuario de Firebase, su rol ('merchant' | 'customer' | '')
// y las acciones de sesión. El rol aquí solo decide qué pantallas mostrar;
// la seguridad real la aplica el backend con el mismo token.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(SIGNED_OUT)
  const [loading, setLoading] = useState(Boolean(auth))

  useEffect(() => {
    if (!auth) return undefined
    return onAuthStateChanged(auth, async (u) => {
      setSession(await readSession(u))
      setLoading(false)
    })
  }, [])

  const value = {
    ...session,
    loading,
    signInWithEmail: (email, password) => signInWithEmailAndPassword(auth, email, password),
    signUpWithEmail: (email, password) => createUserWithEmailAndPassword(auth, email, password),
    signInWithGoogle: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signOut: () => signOut(auth),
    // Llamar después de que el backend cambie el rol, para traer los claims nuevos.
    refreshClaims: async () => {
      const next = await readSession(auth.currentUser, true)
      setSession(next)
      return next
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

// Mensajes en español para los errores más comunes de Firebase Auth.
const MESSAGES = {
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/invalid-email': 'El email no es válido.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese email. Inicia sesión.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento y vuelve a intentar.',
  'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
  'auth/network-request-failed': 'Sin conexión con Firebase. Revisa tu internet.',
}

export function authErrorMessage(e) {
  return MESSAGES[e?.code] || e?.message || 'No se pudo iniciar sesión.'
}
