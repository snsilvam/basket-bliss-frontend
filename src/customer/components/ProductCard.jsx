import Icon from './Icon'
import { AnchetaArt } from './Artwork'
import { formatCOP } from '../../shared/lib/format'
import { occasionLabel } from '../../shared/lib/occasions'
import { LOW_STOCK, plural } from '../lib/shop'

// Tarjeta de una ancheta en la vitrina. Toda la tarjeta abre el detalle (el botón del título
// se estira sobre ella), así funciona igual con mouse, touch y teclado.
export default function ProductCard({ ancheta, index, isBestSeller, onOpen }) {
  const { name, description, price, available, sold = 0, images = [], items = [], occasions = [] } = ancheta
  const soldOut = available === 0
  const low = !soldOut && available <= LOW_STOCK
  const [cover, second] = images
  const preview = items.slice(0, 3).map((it) => it.productName)

  return (
    <article
      className={soldOut ? 'bb-card is-soldout' : 'bb-card'}
      // --vt es el nombre de la tarjeta en la transición al filtrar u ordenar (ver Shop.jsx).
      style={{ '--i': Math.min(index, 12), '--vt': `card-${ancheta.id}` }}
    >
      <div className="bb-card-media">
        {cover ? (
          <>
            <img className="bb-card-img" src={cover.url} alt="" loading="lazy" decoding="async" />
            {second && <img className="bb-card-img bb-card-img-alt" src={second.url} alt="" loading="lazy" decoding="async" />}
          </>
        ) : (
          <AnchetaArt name={name} />
        )}
        <div className="bb-card-tags">
          {isBestSeller && !soldOut && (
            <span className="bb-tag bb-tag-top">
              <Icon name="flame" size={14} />
              Más vendida
            </span>
          )}
          {low && (
            <span className="bb-tag bb-tag-low">
              <span className="bb-pulse" aria-hidden="true" />
              {available === 1 ? '¡Queda 1!' : `¡Quedan ${available}!`}
            </span>
          )}
        </div>
        {soldOut && <span className="bb-soldout-ribbon">Agotada</span>}
      </div>

      <div className="bb-card-body">
        {occasions.length > 0 && <p className="bb-card-occasions">{occasions.map(occasionLabel).join(' · ')}</p>}
        <h3 className="bb-card-title">
          <button type="button" className="bb-card-open" onClick={() => onOpen(ancheta)}>
            {name}
          </button>
        </h3>
        {description && <p className="bb-card-desc">{description}</p>}
        {items.length > 0 && (
          <p className="bb-card-includes">
            <Icon name="gift" size={15} />
            <span>
              <strong>{plural(items.length, 'producto', 'productos')}:</strong> {preview.join(', ')}
              {items.length > preview.length && '…'}
            </span>
          </p>
        )}

        <div className="bb-card-foot">
          <div className="bb-card-price">
            <span className="bb-price">{formatCOP(price)}</span>
            {sold > 0 && <span className="bb-card-sold">{plural(sold, 'vendida', 'vendidas')}</span>}
          </div>
          <span className="bb-card-cta" aria-hidden="true">
            {soldOut ? <Icon name="clock" size={18} /> : <Icon name="arrow-right" size={18} />}
          </span>
        </div>
      </div>
    </article>
  )
}
