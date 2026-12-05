import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useSearchParams } from 'react-router'
import { customerApi } from '../api'
import { formatCOP } from '../../shared/lib/format'
import { useAction } from '../../shared/hooks/useAction'
import { OCCASIONS } from '../../shared/lib/occasions'
import Icon from '../components/Icon'
import StoreHero from '../components/StoreHero'
import ShopOccasions from '../components/ShopOccasions'
import ShopToolbar from '../components/ShopToolbar'
import ProductCard from '../components/ProductCard'
import ProductSheet from '../components/ProductSheet'
import MyOrders from '../components/MyOrders'
import PaymentBanner from '../components/PaymentBanner'
import { GridSkeleton, RedirectOverlay, Toast } from '../components/Feedback'
import {
  bestSellerId,
  filterAnchetas,
  occasionCounts,
  orderIdFromReference,
  plural,
  sortAnchetas,
  whatsappLink,
} from '../lib/shop'
import '../shop.css'

const PAYMENT_RESULTS = ['aprobado', 'pendiente', 'rechazado']

// Al volver aprobado, la orden pasa a Pagada cuando llega el aviso de Mercado Pago (webhook),
// que puede tardar: se revisa cada POLL_MS, hasta POLL_TRIES veces.
const POLL_MS = 3000
const POLL_TRIES = 10

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Flujo 4: ver anchetas en venta. Flujo 5: comprar una ancheta y pagarla en Mercado Pago.
export default function Shop({ merchant, customerId }) {
  const merchantId = merchant.id
  const [anchetas, setAnchetas] = useState(null) // null mientras carga
  const [orders, setOrders] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recommended')
  const [occasion, setOccasion] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [highlightId, setHighlightId] = useState('')
  const [toast, setToast] = useState(null)
  const [redirecting, setRedirecting] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const { busy: paying, error: payError, run: runPay } = useAction()
  const [searchParams, setSearchParams] = useSearchParams()
  const catalogRef = useRef(null)
  const catalogTitleRef = useRef(null)
  const deferredQuery = useDeferredValue(query)

  const pago = searchParams.get('pago')
  const paymentResult = PAYMENT_RESULTS.includes(pago) ? pago : ''
  const returnedOrderId = orderIdFromReference(searchParams.get('external_reference'))

  const showToast = useCallback((tone, text) => setToast({ tone, text, id: Date.now() }), [])
  const hideToast = useCallback(() => setToast(null), [])

  const loadAnchetas = useCallback(async () => {
    const list = await customerApi.listAnchetas(merchantId)
    setAnchetas(list)
    return list
  }, [merchantId])

  const loadOrders = useCallback(async () => {
    const list = await customerApi.listOrders(merchantId, customerId)
    setOrders(list)
    return list
  }, [merchantId, customerId])

  const loadAll = useCallback(() => {
    setLoadError('')
    return Promise.all([loadAnchetas(), loadOrders()]).catch((e) => setLoadError(e.message))
  }, [loadAnchetas, loadOrders])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  // De vuelta de Mercado Pago. Con la orden en la URL, se sigue hasta que quede pagada;
  // sin ella, se vuelven a pedir las compras una vez, unos segundos después.
  useEffect(() => {
    if (!paymentResult) return undefined
    if (paymentResult !== 'aprobado' || !returnedOrderId) {
      const t = setTimeout(() => loadOrders().catch(() => {}), 5000)
      return () => clearTimeout(t)
    }
    let tries = 0
    let timer
    let stopped = false
    setConfirming(true)
    async function check() {
      tries += 1
      const list = await loadOrders().catch(() => null)
      const order = list?.find((o) => o.id === returnedOrderId)
      const done = list && (!order || order.status !== 'pending_payment')
      if (stopped) return
      if (done || tries >= POLL_TRIES) setConfirming(false)
      else timer = setTimeout(check, POLL_MS)
    }
    timer = setTimeout(check, 1200)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [paymentResult, returnedOrderId, loadOrders])

  // Si el customer vuelve con "Atrás" desde Mercado Pago, el navegador puede restaurar esta
  // página tal como quedó (bfcache): se quita el "Te llevamos…" y se refrescan las compras.
  useEffect(() => {
    function onShow(e) {
      if (!e.persisted) return
      setRedirecting(false)
      loadAll()
    }
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [loadAll])

  useEffect(() => {
    if (payError) showToast('error', payError)
  }, [payError, showToast])

  // Lleva al customer a pagar una orden que ya existe (Mis compras o el banner de pago).
  async function pay(order) {
    const checkout = await runPay(() => customerApi.checkout(merchantId, customerId, order.id))
    if (!checkout) return
    setRedirecting(true)
    window.location.assign(checkout.url)
  }

  // Compra desde el detalle. Si falla al crear la orden, el error sale en el detalle.
  async function buy(ancheta, { quantity, giftMessage }) {
    let order
    try {
      order = await customerApi.createOrder(merchantId, customerId, { anchetaId: ancheta.id, quantity, giftMessage })
    } catch (e) {
      loadAnchetas().catch(() => {}) // p. ej. se acabó el stock mientras miraba: refresca disponibilidad
      throw e
    }
    try {
      const { url } = await customerApi.checkout(merchantId, customerId, order.id)
      // El detalle (un <dialog> modal) taparía el aviso de "Te llevamos a Mercado Pago".
      setSelectedId(null)
      setRedirecting(true)
      window.location.assign(url)
    } catch (e) {
      // La orden ya existe (y su stock está apartado): queda en Mis compras para pagarla después.
      setSelectedId(null)
      setHighlightId(order.id)
      showToast('warn', `Tu orden quedó apartada, pero no pudimos abrir Mercado Pago: ${e.message}. Págala desde Mis compras.`)
      loadAll()
    }
  }

  function dismissBanner() {
    setSearchParams({}, { replace: true })
    setConfirming(false)
  }

  function explore() {
    catalogRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  function exploreOccasion(key) {
    setQuery('')
    setOccasion(key)
    catalogTitleRef.current?.focus({ preventScroll: true })
    explore()
  }

  // Filtrar u ordenar anima las tarjetas a su nuevo lugar (View Transitions), donde exista.
  function animateGrid(update) {
    if (!document.startViewTransition || reducedMotion()) return update()
    const root = document.documentElement
    root.classList.add('bb-vt-cards')
    const vt = document.startViewTransition(() => flushSync(update))
    vt.finished.finally(() => root.classList.remove('bb-vt-cards'))
  }

  const all = anchetas ?? []
  const occasions = useMemo(() => occasionCounts(all), [all])
  const visible = useMemo(
    () => sortAnchetas(filterAnchetas(all, { query: deferredQuery, occasion }), sort),
    [all, deferredQuery, occasion, sort],
  )
  const topId = useMemo(() => bestSellerId(all), [all])
  const anchetasById = useMemo(() => Object.fromEntries(all.map((a) => [a.id, a])), [all])
  const selected = selectedId && anchetasById[selectedId]
  const orderList = orders ?? []
  const activeOrders = orderList.filter((o) => o.status !== 'delivered').length
  const pending = orderList.filter((o) => o.status === 'pending_payment')
  const returnedOrder = returnedOrderId ? orderList.find((o) => o.id === returnedOrderId) : undefined
  const filtering = occasion !== 'all' || deferredQuery.trim() !== ''
  const occasionName = OCCASIONS.find((o) => o.key === occasion)?.label

  return (
    <div className="bb-shop">
      {paymentResult && (
        <PaymentBanner
          result={paymentResult}
          order={returnedOrder}
          confirming={confirming}
          busy={paying}
          onPay={pay}
          onDismiss={dismissBanner}
        />
      )}

      <StoreHero merchant={merchant} anchetas={anchetas} onExplore={explore} onOpen={(a) => setSelectedId(a.id)} />

      {!paymentResult && pending.length > 0 && (
        <aside className="bb-nudge">
          <span className="bb-nudge-icon">
            <Icon name="clock" size={20} />
          </span>
          <p>
            <strong>
              {pending.length === 1 ? 'Tienes una compra sin pagar' : `Tienes ${pending.length} compras sin pagar`}
            </strong>
            <span>
              {pending[0].anchetaName} · {formatCOP(pending[0].total)} — está apartada para ti.
            </span>
          </p>
          <button type="button" className="bb-btn bb-btn-primary" disabled={paying} onClick={() => pay(pending[0])}>
            Pagar ahora
          </button>
        </aside>
      )}

      {loadError && (
        <div className="bb-load-error" role="alert">
          <Icon name="alert" size={20} />
          <span>No pudimos cargar la tienda: {loadError}</span>
          <button type="button" className="bb-btn bb-btn-soft bb-btn-sm" onClick={loadAll}>
            Reintentar
          </button>
        </div>
      )}

      <ShopOccasions anchetas={all} onSelect={exploreOccasion} />

      <section className="bb-catalog" ref={catalogRef} aria-labelledby="bb-catalog-title">
        <header className="bb-section-head">
          <div>
            <p className="bb-eyebrow">Nuestra vitrina</p>
            <h2 id="bb-catalog-title" ref={catalogTitleRef} tabIndex={-1} className="bb-section-title">
              Elige la ancheta <em>perfecta</em>
            </h2>
          </div>
        </header>

        <ShopToolbar
          query={query}
          onQuery={setQuery}
          sort={sort}
          onSort={(s) => animateGrid(() => setSort(s))}
          occasion={occasion}
          onOccasion={(o) => animateGrid(() => setOccasion(o))}
          occasions={occasions}
          total={all.length}
          activeOrders={activeOrders}
        />

        {anchetas === null ? (
          !loadError && <GridSkeleton />
        ) : all.length === 0 ? (
          <div className="bb-empty">
            <span className="bb-empty-icon">
              <Icon name="gift" size={32} strokeWidth={1.5} />
            </span>
            <h3>Pronto habrá anchetas aquí</h3>
            <p>{merchant.name} está preparando su vitrina.</p>
            {merchant.whatsapp && (
              <a
                className="bb-btn bb-btn-whatsapp"
                href={whatsappLink(merchant.whatsapp, 'Hola, ¿qué anchetas tienen disponibles?')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="chat" size={18} /> Pregúntanos por WhatsApp
              </a>
            )}
          </div>
        ) : (
          <>
            <p className="bb-results" aria-live="polite">
              {filtering ? (
                <>
                  {plural(visible.length, 'ancheta', 'anchetas')}
                  {occasionName && ` para ${occasionName}`}
                  {deferredQuery.trim() && ` con «${deferredQuery.trim()}»`}
                  <button
                    type="button"
                    className="bb-link"
                    onClick={() =>
                      animateGrid(() => {
                        setOccasion('all')
                        setQuery('')
                      })
                    }
                  >
                    Ver todas
                  </button>
                </>
              ) : (
                plural(all.length, 'ancheta', 'anchetas')
              )}
            </p>
            {visible.length === 0 ? (
              <div className="bb-empty bb-empty-sm">
                <span className="bb-empty-icon">
                  <Icon name="search" size={28} strokeWidth={1.5} />
                </span>
                <h3>No encontramos anchetas así</h3>
                <p>Prueba con otra palabra u ocasión.</p>
              </div>
            ) : (
              <div className="bb-grid">
                {visible.map((a, i) => (
                  <ProductCard
                    key={a.id}
                    ancheta={a}
                    index={i}
                    isBestSeller={a.id === topId}
                    onOpen={(x) => setSelectedId(x.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {orders !== null && (
        <MyOrders
          orders={orderList}
          anchetasById={anchetasById}
          busy={paying}
          highlightId={highlightId || returnedOrderId}
          onPay={pay}
          onReorder={(a) => setSelectedId(a.id)}
          onExplore={explore}
        />
      )}

      <footer className="bb-footer">
        <span>
          <Icon name="lock" size={14} /> Pagos procesados por Mercado Pago
        </span>
        <span>
          {merchant.name}
          {merchant.whatsapp && (
            <>
              {' · '}
              <a href={whatsappLink(merchant.whatsapp, 'Hola, tengo una pregunta.')} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </>
          )}
        </span>
      </footer>

      {selected && (
        <ProductSheet
          key={selected.id}
          ancheta={selected}
          merchant={merchant}
          isBestSeller={selected.id === topId}
          onClose={() => setSelectedId(null)}
          onBuy={buy}
        />
      )}

      <Toast toast={toast} onDone={hideToast} />
      {redirecting && <RedirectOverlay />}
    </div>
  )
}
