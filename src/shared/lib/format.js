const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' })

export const formatCOP = (n) => cop.format(n)
export const formatDate = (iso) => date.format(new Date(iso))

// Ciclo de vida de una orden, en orden. El merchant la mueve a mano: un paso adelante o uno atrás.
export const ORDER_FLOW = ['pending_payment', 'paid', 'in_progress', 'in_transit', 'delivered']

export const ORDER_STATUS = {
  pending_payment: 'Pendiente de pago',
  paid: 'Pagada',
  in_progress: 'En progreso',
  in_transit: 'En camino',
  delivered: 'Entregada',
}

// Un estado fuera del flujo (por ejemplo, editado a mano en Firestore) se muestra tal cual.
export const orderStatusLabel = (status) => ORDER_STATUS[status] ?? (status || 'Sin estado')
