import { merchantPath as m, request } from '../shared/api/http'

// Endpoints que usa el panel del merchant. El backend solo deja tocar el merchant del token.
export const merchantApi = {
  // Flujo 1: registra la tienda del usuario con sesión (el email sale de la sesión).
  createMerchant: (body) => request('/merchants', { method: 'POST', body }),
  getMerchant: (merchantId) => request(m(merchantId)),

  // Portada de la Tienda que ven los customers: eslogan, WhatsApp, logo y foto de portada.
  updateMerchant: (merchantId, body) => request(m(merchantId), { method: 'PATCH', body }),
  setMerchantImage: (merchantId, kind, file) => {
    const body = new FormData()
    body.append('image', file)
    return request(`${m(merchantId)}/branding/${kind}`, { method: 'PUT', body })
  },
  removeMerchantImage: (merchantId, kind) => request(`${m(merchantId)}/branding/${kind}`, { method: 'DELETE' }),

  // Flujo 2
  listProducts: (merchantId) => request(`${m(merchantId)}/products`),
  createProduct: (merchantId, body) => request(`${m(merchantId)}/products`, { method: 'POST', body }),
  deleteProduct: (merchantId, productId) => request(`${m(merchantId)}/products/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
  listAnchetas: (merchantId) => request(`${m(merchantId)}/anchetas`),
  createAncheta: (merchantId, body) => request(`${m(merchantId)}/anchetas`, { method: 'POST', body }),
  deleteAncheta: (merchantId, anchetaId) =>
    request(`${m(merchantId)}/anchetas/${encodeURIComponent(anchetaId)}`, { method: 'DELETE' }),
  updateAncheta: (merchantId, anchetaId, body) =>
    request(`${m(merchantId)}/anchetas/${encodeURIComponent(anchetaId)}`, { method: 'PATCH', body }),
  addAnchetaImage: (merchantId, anchetaId, file) => {
    const body = new FormData()
    body.append('image', file)
    return request(`${m(merchantId)}/anchetas/${encodeURIComponent(anchetaId)}/images`, { method: 'POST', body })
  },
  removeAnchetaImage: (merchantId, anchetaId, imageId) =>
    request(`${m(merchantId)}/anchetas/${encodeURIComponent(anchetaId)}/images/${encodeURIComponent(imageId)}`, {
      method: 'DELETE',
    }),

  // Flujo 3: los customers llegan por invitación.
  listCustomers: (merchantId) => request(`${m(merchantId)}/customers`),
  createInvitation: (merchantId) => request(`${m(merchantId)}/invitations`, { method: 'POST' }),

  // Flujo 6: órdenes de todos los customers. Solo el merchant cambia el estado, a mano.
  listOrders: (merchantId) => request(`${m(merchantId)}/orders`),
  updateOrderStatus: (merchantId, orderId, status) =>
    request(`${m(merchantId)}/orders/${encodeURIComponent(orderId)}`, { method: 'PATCH', body: { status } }),
}
