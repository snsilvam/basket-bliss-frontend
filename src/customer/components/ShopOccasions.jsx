import Icon from './Icon'
import { occasionCounts, sortAnchetas } from '../lib/shop'

export default function ShopOccasions({ anchetas, onSelect }) {
  const available = sortAnchetas(anchetas.filter((ancheta) => ancheta.available > 0), 'recommended')
  const featured = occasionCounts(available).sort((a, b) => b.count - a.count).slice(0, 3)

  if (!featured.length) return null

  return (
    <section className="bb-occasions" aria-labelledby="bb-occasions-title">
      <h2 id="bb-occasions-title" className="bb-section-title">
        Compra por <em>ocasión</em>
      </h2>
      <ul className="bb-occasions-grid">
        {featured.map(({ key, label }) => {
          const photo = available.find((ancheta) => ancheta.occasions.includes(key) && ancheta.images[0]?.url)?.images[0]

          return (
            <li key={key}>
              <button type="button" className="bb-occasion-link" onClick={() => onSelect(key)}>
                <span className="bb-occasion-media" aria-hidden="true">
                  {photo ? <img src={photo.url} alt="" loading="lazy" decoding="async" /> : <Icon name="gift" size={40} />}
                </span>
                <span className="bb-occasion-label">
                  {label}
                  <Icon name="arrow-right" size={16} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
