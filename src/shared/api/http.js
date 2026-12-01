import { auth } from '../auth/firebase'

// Cliente HTTP mínimo del backend. Lanza Error con el mensaje que devuelve la API.
// Cada área (merchant/, customer/) arma su propio cliente encima de esto.
// Si hay sesión, envía el ID token de Firebase para que el backend sepa quién llama.
export async function request(path, { method = 'GET', body } = {}) {
  const isForm = body instanceof FormData
  const headers = {}
  if (body && !isForm) headers['Content-Type'] = 'application/json'
  const token = await auth?.currentUser?.getIdToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body && !isForm ? JSON.stringify(body) : body,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.error || `Error ${res.status} llamando a la API`)
  }
  return data
}

export const merchantPath = (merchantId) => `/merchants/${encodeURIComponent(merchantId)}`
export const customerPath = (merchantId, customerId) =>
  `${merchantPath(merchantId)}/customers/${encodeURIComponent(customerId)}`
