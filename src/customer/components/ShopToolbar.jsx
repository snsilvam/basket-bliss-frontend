import Icon from './Icon'
import { SORTS } from '../lib/shop'

// Barra fija al hacer scroll: buscar, ordenar, filtrar por ocasión e ir a Mis compras.
export default function ShopToolbar({ query, onQuery, sort, onSort, occasion, onOccasion, occasions, total, activeOrders }) {
  return (
    <div className="bb-toolbar">
      <div className="bb-toolbar-row">
        <label className="bb-search">
          <Icon name="search" size={18} />
          <span className="bb-sr">Buscar anchetas</span>
          <input
            type="search"
            placeholder="Busca una ancheta o un producto…"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            autoComplete="off"
            enterKeyHint="search"
          />
        </label>

        <label className="bb-sort">
          <span className="bb-sort-label">Ordenar por</span>
          <select value={sort} onChange={(e) => onSort(e.target.value)}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <a className="bb-orders-link" href="#mis-compras">
          <Icon name="bag" size={18} />
          <span className="bb-orders-link-text">Mis compras</span>
          {activeOrders > 0 && (
            <span className="bb-count-dot" aria-label={`${activeOrders} en curso`}>
              {activeOrders}
            </span>
          )}
        </a>
      </div>

      {occasions.length > 0 && (
        <div className="bb-chips" role="group" aria-label="Filtrar por ocasión">
          <Chip active={occasion === 'all'} onClick={() => onOccasion('all')} count={total}>
            Todas
          </Chip>
          {occasions.map((o) => (
            <Chip key={o.key} active={occasion === o.key} onClick={() => onOccasion(o.key)} count={o.count}>
              <span aria-hidden="true">{o.emoji}</span> {o.label}
            </Chip>
          ))}
        </div>
      )}
    </div>
  )
}

function Chip({ active, onClick, count, children }) {
  return (
    <button type="button" className="bb-chip" aria-pressed={active} onClick={onClick}>
      {children}
      <span className="bb-chip-count">{count}</span>
    </button>
  )
}
