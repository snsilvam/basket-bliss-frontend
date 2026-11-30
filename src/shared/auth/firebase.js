import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

// Configuración web de Firebase, leída de .env.local (ver .env.example).
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId)

// Sin configuración no se inicializa Firebase: la app muestra un aviso en vez de romperse.
export const auth = firebaseConfigured ? getAuth(initializeApp(config)) : null
