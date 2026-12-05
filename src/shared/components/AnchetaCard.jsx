import { formatCOP } from '../lib/format'
import { occasionLabel } from '../lib/occasions'

export default function AnchetaCard({ ancheta, children }) {
  const soldOut = ancheta.available === 0
  const cover = ancheta.images?.[0]
  return (
    <article className="ancheta">
      {cover && <img className="ancheta-cover" src={cover.url} alt={ancheta.name} loading="lazy" />}
      <header>
        <h3>{ancheta.name}</h3>
        <span className="price">{formatCOP(ancheta.price)}</span>
      </header>
      {ancheta.description && <p className="muted">{ancheta.description}</p>}
      <ul className="items">
        {ancheta.items.map((it) => (
          <li key={it.productId}>
            {it.quantity} × {it.productName}
          </li>
        ))}
      </ul>
      {ancheta.occasions?.length > 0 && (
        <p className="occasion-line">{ancheta.occasions.map(occasionLabel).join(' · ')}</p>
      )}
      <div className="badges">
        <p className={soldOut ? 'badge out' : 'badge'}>{soldOut ? 'Agotada' : `${ancheta.available} disponibles`}</p>
        {ancheta.sold > 0 && <p className="badge neutral">{ancheta.sold} vendidas</p>}
      </div>
      {children}
    </article>
  )
}
