// Cliente mínimo del backend. Lanza Error con el mensaje que devuelve la API.
async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.error || `Error ${res.status} llamando a la API`)
  }
  return data
}

const m = (merchantId) => `/merchants/${encodeURIComponent(merchantId)}`
const c = (merchantId, customerId) => `${m(merchantId)}/customers/${encodeURIComponent(customerId)}`

export const api = {
  // Flujo 1
  listMerchants: () => request('/merchants'),
  createMerchant: (body) => request('/merchants', { method: 'POST', body }),

  // Flujo 2
  listProducts: (merchantId) => request(`${m(merchantId)}/products`),
  createProduct: (merchantId, body) => request(`${m(merchantId)}/products`, { method: 'POST', body }),
  listAnchetas: (merchantId) => request(`${m(merchantId)}/anchetas`),
  createAncheta: (merchantId, body) => request(`${m(merchantId)}/anchetas`, { method: 'POST', body }),

  // Flujo 3
  listCustomers: (merchantId) => request(`${m(merchantId)}/customers`),
  createCustomer: (merchantId, body) => request(`${m(merchantId)}/customers`, { method: 'POST', body }),

  // Flujos 4 y 5
  listOrders: (merchantId, customerId) => request(`${c(merchantId, customerId)}/orders`),
  createOrder: (merchantId, customerId, body) =>
    request(`${c(merchantId, customerId)}/orders`, { method: 'POST', body }),
}
