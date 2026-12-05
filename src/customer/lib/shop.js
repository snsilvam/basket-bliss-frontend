import { OCCASIONS, occasionLabel } from '../../shared/lib/occasions'

// Desde cuántas unidades disponibles una ancheta muestra "¡Quedan N!".
export const LOW_STOCK = 5

// El backend acepta hasta 100 unidades por orden (orders.maxQuantity).
export const MAX_PER_ORDER = 100

// Largo máximo de la dedicatoria; debe coincidir con orders.MaxGiftMessage del backend.
export const MAX_GIFT_MESSAGE = 300

export const SORTS = [
  { key: 'recommended', label: 'Recomendadas' },
  { key: 'bestsellers', label: 'Más vendidas' },
  { key: 'price-asc', label: 'Menor precio' },
  { key: 'price-desc', label: 'Mayor precio' },
]

const inStock = (a) => (a.available > 0 ? 1 : 0)
const newest = (a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')

// Las agotadas van siempre al final; dentro de cada grupo manda el orden elegido.
const COMPARE = {
  recommended: (a, b) => (b.sold ?? 0) - (a.sold ?? 0) || newest(a, b),
  bestsellers: (a, b) => (b.sold ?? 0) - (a.sold ?? 0) || a.price - b.price,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
}

export function sortAnchetas(list, sort) {
  const compare = COMPARE[sort] ?? COMPARE.recommended
  return [...list].sort((a, b) => inStock(b) - inStock(a) || compare(a, b))
}

// Busca sin importar tildes ni mayúsculas: "cumpleanos" encuentra "Cumpleaños".
export const normalize = (text) =>
  (text ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

function haystack(a) {
  return normalize(
    [a.name, a.description, ...(a.items ?? []).map((it) => it.productName), ...(a.occasions ?? []).map(occasionLabel)].join(
      ' ',
    ),
  )
}

export function filterAnchetas(list, { query, occasion }) {
  const q = normalize(query)
  return list.filter(
    (a) => (occasion === 'all' || a.occasions?.includes(occasion)) && (!q || haystack(a).includes(q)),
  )
}

// Ocasiones que tienen al menos una ancheta, con cuántas: solo esas se muestran como filtro.
export function occasionCounts(list) {
  return OCCASIONS.map((o) => ({ ...o, count: list.filter((a) => a.occasions?.includes(o.key)).length })).filter(
    (o) => o.count > 0,
  )
}

// La ancheta con más unidades vendidas (si vendió alguna) lleva la etiqueta "Más vendida".
export function bestSellerId(list) {
  let best
  for (const a of list) if ((a.sold ?? 0) > 0 && (!best || a.sold > best.sold)) best = a
  return best?.id
}

// Enlace de WhatsApp con un mensaje ya escrito. El número viene solo con dígitos e indicativo.
export const whatsappLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`

// Mercado Pago agrega external_reference ("merchantId/orderId") a la URL de regreso del checkout.
export function orderIdFromReference(reference) {
  const [, orderId] = (reference ?? '').split('/')
  return orderId || ''
}

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

// Iniciales para el monograma cuando no hay logo o foto: "Dulce Detalle" → "DD".
export function initials(name) {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean)
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2)).toUpperCase()
}

// Un número estable por nombre, para que el fondo de una ancheta sin foto no cambie entre visitas.
export function hashOf(text) {
  let h = 0
  for (const ch of text ?? '') h = (h * 31 + ch.codePointAt(0)) | 0
  return Math.abs(h)
}
