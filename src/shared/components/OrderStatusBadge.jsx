import { ORDER_FLOW, orderStatusLabel } from '../lib/format'

// Color según la etapa: por cobrar (naranja), en curso (azul), entregada (verde), fuera del flujo (gris).
const TONE = {
  pending_payment: 'pending',
  paid: 'info',
  in_progress: 'info',
  in_transit: 'info',
  delivered: '',
}

export default function OrderStatusBadge({ status }) {
  const tone = ORDER_FLOW.includes(status) ? TONE[status] : 'neutral'
  return <span className={tone ? `badge ${tone}` : 'badge'}>{orderStatusLabel(status)}</span>
}
