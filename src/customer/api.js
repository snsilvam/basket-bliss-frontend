import { customerPath as c, merchantPath as m, request } from '../shared/api/http'

// Endpoints que usa la tienda del customer. El backend solo deja ver su tienda y sus compras.
export const customerApi = {
  // Alta: acepta la invitación del merchant y queda como customer de esa tienda.
  acceptInvitation: (token, body) =>
    request(`/invitations/${encodeURIComponent(token)}/accept`, { method: 'POST', body }),

  getMerchant: (merchantId) => request(m(merchantId)),

  // Flujo 4
  listAnchetas: (merchantId) => request(`${m(merchantId)}/anchetas`).then((list) => (list ?? []).filter((a) => !a.status || a.status === 'published').map(withLists)),

  // Flujo 5
  listOrders: (merchantId, customerId) => request(`${c(merchantId, customerId)}/orders`),
  createOrder: (merchantId, customerId, body) =>
    request(`${c(merchantId, customerId)}/orders`, { method: 'POST', body }),

  // Pago en Mercado Pago: responde { url } y el front lleva al customer allá.
  checkout: (merchantId, customerId, orderId) =>
    request(`${c(merchantId, customerId)}/orders/${encodeURIComponent(orderId)}/checkout`, { method: 'POST' }),
}

// Go manda null en una lista vacía (p. ej. las anchetas creadas antes de las ocasiones), y un
// valor por defecto al desestructurar solo cubre undefined: aquí toda lista llega como arreglo.
function withLists(a) {
  return { ...a, items: a.items ?? [], images: a.images ?? [], occasions: a.occasions ?? [] }
}
