const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' })

export const formatCOP = (n) => cop.format(n)
export const formatDate = (iso) => date.format(new Date(iso))

export const ORDER_STATUS = {
  pending_payment: 'Pendiente de pago',
}
