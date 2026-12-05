import { useId, useLayoutEffect, useRef, useState } from 'react'
import Icon from './Icon'
import Gallery from './Gallery'
import { useAction } from '../../shared/hooks/useAction'
import { formatCOP } from '../../shared/lib/format'
import { occasionEmoji, occasionLabel } from '../../shared/lib/occasions'
import { LOW_STOCK, MAX_GIFT_MESSAGE, MAX_PER_ORDER, plural, whatsappLink } from '../lib/shop'

// Detalle de una ancheta en un <dialog> modal: el navegador da el foco atrapado, Esc para
// cerrar y el fondo inerte. En celular sube como una hoja desde abajo.
//
// onBuy(ancheta, { quantity, giftMessage }) crea la orden y lleva a Mercado Pago; si lanza un
// error, se muestra aquí mismo.
export default function ProductSheet({ ancheta, merchant, isBestSeller, onClose, onBuy }) {
  const dialog = useRef(null)
  const [closing, setClosing] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [giftOpen, setGiftOpen] = useState(false)
  const [giftMessage, setGiftMessage] = useState('')
  const { busy, error, run } = useAction()
  const titleId = useId()
  const giftId = useId()

  const { name, description, price, available, sold = 0, images = [], items = [], occasions = [] } = ancheta
  const soldOut = available === 0
  const max = Math.max(1, Math.min(available, MAX_PER_ORDER))
  // Si el stock bajó mientras miraba (se recarga tras un error), la cantidad se ajusta.
  const qty = Math.min(quantity, max)
  const total = price * qty

  useLayoutEffect(() => {
    const d = dialog.current
    if (!d.open) d.showModal()
    // El scroll de la página queda quieto detrás del modal.
    document.documentElement.classList.add('bb-modal-open')
    return () => document.documentElement.classList.remove('bb-modal-open')
  }, [])

  // Cerrar espera la animación de salida; sin animaciones (prefers-reduced-motion) cierra ya.
  function requestClose() {
    if (busy) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return onClose()
    setClosing(true)
    setTimeout(onClose, 220)
  }

  async function submit(e) {
    e.preventDefault()
    await run(() => onBuy(ancheta, { quantity: qty, giftMessage: giftOpen ? giftMessage.trim() : '' }))
  }

  const stockText = soldOut
    ? 'Agotada por ahora'
    : available <= LOW_STOCK
      ? available === 1
        ? '¡Queda solo 1!'
        : `¡Quedan solo ${available}!`
      : 'Disponible'

  return (
    <dialog
      ref={dialog}
      className={closing ? 'bb-sheet is-closing' : 'bb-sheet'}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      // Si el navegador lo cierra por su cuenta (p. ej. Esc repetido), se desmonta igual.
      onClose={onClose}
      // Un clic en el fondo (fuera del panel) cae en el propio <dialog>.
      onClick={(e) => e.target === e.currentTarget && requestClose()}
    >
      <div className="bb-sheet-panel">
        <span className="bb-sheet-grip" aria-hidden="true" />
        <button type="button" className="bb-icon-btn bb-sheet-close" onClick={requestClose} aria-label="Cerrar">
          <Icon name="close" />
        </button>

        <Gallery images={images} name={name} soldOut={soldOut} />

        <div className="bb-sheet-info">
          <div className="bb-sheet-kicker">
            {isBestSeller && !soldOut && (
              <span className="bb-tag bb-tag-top">
                <Icon name="flame" size={14} /> Más vendida
              </span>
            )}
            {occasions.map((o) => (
              <span key={o} className="bb-tag bb-tag-soft">
                <span aria-hidden="true">{occasionEmoji(o)}</span> {occasionLabel(o)}
              </span>
            ))}
          </div>

          <h2 id={titleId} className="bb-sheet-title">
            {name}
          </h2>
          <p className="bb-sheet-price">
            <span className="bb-price bb-price-lg">{formatCOP(price)}</span>
            {sold > 0 && <span className="bb-sheet-sold">{plural(sold, 'vendida', 'vendidas')}</span>}
          </p>
          {description && <p className="bb-sheet-desc">{description}</p>}

          {items.length > 0 && (
            <section className="bb-contents" aria-label="Qué trae esta ancheta">
              <h3>Qué trae esta ancheta</h3>
              <ul>
                {items.map((it) => (
                  <li key={it.productId}>
                    <span className="bb-check">
                      <Icon name="check" size={14} strokeWidth={2.4} />
                    </span>
                    <span className="bb-contents-name">{it.productName}</span>
                    {it.quantity > 1 && <span className="bb-contents-qty">×{it.quantity}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <form className="bb-buybox" onSubmit={submit}>
            <p className={soldOut ? 'bb-stock is-out' : available <= LOW_STOCK ? 'bb-stock is-low' : 'bb-stock'}>
              <span className="bb-stock-dot" aria-hidden="true" />
              {stockText}
            </p>

            {!soldOut && (
              <>
                <div className="bb-buy-row">
                  <span className="bb-buy-label" id={`${titleId}-qty`}>
                    Cantidad
                  </span>
                  <Stepper value={qty} max={max} onChange={setQuantity} labelledBy={`${titleId}-qty`} />
                </div>

                {giftOpen ? (
                  <div className="bb-gift">
                    <label htmlFor={giftId} className="bb-buy-label">
                      <Icon name="pen" size={16} /> Dedicatoria para la tarjeta
                    </label>
                    <textarea
                      id={giftId}
                      rows={3}
                      maxLength={MAX_GIFT_MESSAGE}
                      placeholder="¡Feliz cumpleaños! Con cariño, …"
                      value={giftMessage}
                      onChange={(e) => setGiftMessage(e.target.value)}
                      autoFocus
                    />
                    <div className="bb-gift-foot">
                      <span>La tienda la recibe con tu pedido.</span>
                      <span className="bb-counter">
                        {giftMessage.length}/{MAX_GIFT_MESSAGE}
                      </span>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="bb-gift-toggle" onClick={() => setGiftOpen(true)}>
                    <Icon name="pen" size={16} />
                    Agregar una dedicatoria
                    <span className="bb-gift-optional">opcional</span>
                  </button>
                )}
              </>
            )}

            {error && (
              <p className="bb-inline-error" role="alert">
                <Icon name="alert" size={16} /> {error}
              </p>
            )}

            <div className="bb-buy-sticky">
              {!soldOut && (
                <div className="bb-total">
                  <span>Total</span>
                  <strong key={total} className="bb-total-amount">
                    {formatCOP(total)}
                  </strong>
                </div>
              )}
              <button type="submit" className="bb-btn bb-btn-primary bb-btn-lg bb-btn-block bb-btn-shine" disabled={busy || soldOut}>
                {busy ? (
                  <>
                    <span className="bb-spinner" aria-hidden="true" /> Preparando tu pago…
                  </>
                ) : soldOut ? (
                  'Agotada'
                ) : (
                  <>
                    <Icon name="lock" size={18} /> Comprar y pagar
                  </>
                )}
              </button>
            </div>

            <p className="bb-secure">
              <Icon name="lock" size={14} />
              Pagas en Mercado Pago y vuelves aquí al terminar.
            </p>
            {merchant.whatsapp && (
              <a
                className="bb-ask"
                href={whatsappLink(
                  merchant.whatsapp,
                  soldOut
                    ? `Hola, ¿cuándo vuelve a estar disponible la ancheta «${name}»?`
                    : `Hola, tengo una pregunta sobre la ancheta «${name}».`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="chat" size={16} />
                {soldOut ? 'Pregunta cuándo vuelve' : '¿Dudas? Escríbenos por WhatsApp'}
              </a>
            )}
          </form>
        </div>
      </div>
    </dialog>
  )
}

function Stepper({ value, max, onChange, labelledBy }) {
  return (
    <div className="bb-stepper" role="group" aria-labelledby={labelledBy}>
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="Quitar una">
        <Icon name="minus" size={16} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Agregar una">
        <Icon name="plus" size={16} />
      </button>
    </div>
  )
}
