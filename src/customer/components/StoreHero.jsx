import Icon from './Icon'
import { StoreMark } from './Artwork'
import { plural, whatsappLink } from '../lib/shop'

// Portada de la Tienda: identidad de la tienda, invitación a explorar y datos que dan confianza.
// Sin foto de portada, muestra un collage con las fotos de las anchetas más vendidas.
export default function StoreHero({ merchant, anchetas, onExplore, onOpen }) {
  const list = anchetas ?? []
  const inStock = list.filter((a) => a.available > 0).length
  const sold = list.reduce((n, a) => n + (a.sold ?? 0), 0)
  const hasCover = Boolean(merchant.coverUrl)
  const showcase = hasCover
    ? []
    : list
        .filter((a) => a.images?.length && a.available > 0)
        .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0))
        .slice(0, 3)

  return (
    <section
      className={hasCover ? 'bb-hero has-cover' : 'bb-hero'}
      style={hasCover ? { '--cover': `url("${merchant.coverUrl}")` } : undefined}
      aria-labelledby="bb-store-name"
    >
      <div className="bb-hero-bg" aria-hidden="true">
        <span className="bb-blob b1" />
        <span className="bb-blob b2" />
        <span className="bb-blob b3" />
      </div>

      <div className="bb-hero-copy">
        <div className="bb-hero-id">
          <StoreMark merchant={merchant} size={56} />
          <span className="bb-eyebrow">Tienda de anchetas</span>
        </div>
        <h1 id="bb-store-name" className="bb-hero-title">
          {merchant.name}
        </h1>
        {merchant.tagline && <p className="bb-hero-tagline">{merchant.tagline}</p>}

        <div className="bb-hero-actions">
          <button type="button" className="bb-btn bb-btn-primary bb-btn-lg" onClick={onExplore}>
            Ver anchetas
            <Icon name="arrow-down" size={18} />
          </button>
          {merchant.whatsapp && (
            <a
              className="bb-btn bb-btn-whatsapp bb-btn-lg"
              href={whatsappLink(merchant.whatsapp, `Hola, vi tu tienda ${merchant.name} y tengo una pregunta.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="chat" size={18} />
              Escríbenos
            </a>
          )}
        </div>

        <ul className="bb-hero-facts">
          <li>
            <Icon name="lock" size={16} />
            Pago seguro con Mercado Pago
          </li>
          {inStock > 0 && (
            <li>
              <Icon name="gift" size={16} />
              {plural(inStock, 'ancheta disponible', 'anchetas disponibles')}
            </li>
          )}
          {sold > 0 && (
            <li>
              <Icon name="heart" size={16} />
              {plural(sold, 'vendida', 'vendidas')}
            </li>
          )}
        </ul>
      </div>

      {showcase.length > 0 && (
        <div className="bb-showcase" data-count={showcase.length}>
          {showcase.map((a, i) => (
            <button
              key={a.id}
              type="button"
              className="bb-polaroid"
              style={{ '--i': i }}
              onClick={() => onOpen(a)}
              aria-label={`Ver ${a.name}`}
            >
              <img src={a.images[0].url} alt="" decoding="async" />
              <span className="bb-polaroid-caption">{a.name}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
