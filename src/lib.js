import { useState } from 'react'

const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' })

export const formatCOP = (n) => cop.format(n)
export const formatDate = (iso) => date.format(new Date(iso))

export const ORDER_STATUS = {
  pending_payment: 'Pendiente de pago',
}

// useAction envuelve una llamada a la API con estado de "ocupado" y error.
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(fn) {
    setBusy(true)
    setError('')
    try {
      return await fn()
    } catch (e) {
      setError(e.message)
      return undefined
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, run }
}
