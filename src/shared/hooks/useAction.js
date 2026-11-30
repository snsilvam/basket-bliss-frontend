import { useState } from 'react'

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
