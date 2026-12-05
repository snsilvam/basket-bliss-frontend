import Icon from './Icon'
import { hashOf, initials } from '../lib/shop'

// Fondos cálidos para lo que no tiene foto. Se elige uno estable según el nombre.
const PALETTES = [
  ['#fde3cf', '#f6a877'],
  ['#fbe9d0', '#e9b65b'],
  ['#fadcd9', '#e98a7b'],
  ['#efe4d2', '#c9a27a'],
]

// AnchetaArt reemplaza la foto de una ancheta que todavía no tiene: un regalo con su inicial.
export function AnchetaArt({ name, className = '' }) {
  const [a, b] = PALETTES[hashOf(name) % PALETTES.length]
  return (
    <div className={`bb-art ${className}`} style={{ '--art-a': a, '--art-b': b }} aria-hidden="true">
      <span className="bb-art-ring" />
      <Icon name="gift" size={44} strokeWidth={1.4} />
      <span className="bb-art-initial">{initials(name).slice(0, 1)}</span>
    </div>
  )
}

// StoreMark es el logo de la tienda o, si no tiene, su monograma.
export function StoreMark({ merchant, size = 64, className = '' }) {
  const style = { '--mark-size': `${size}px` }
  if (merchant.logoUrl) {
    return (
      <span className={`bb-mark ${className}`} style={style}>
        <img src={merchant.logoUrl} alt={`Logo de ${merchant.name}`} />
      </span>
    )
  }
  return (
    <span className={`bb-mark bb-mark-mono ${className}`} style={style} aria-hidden="true">
      {initials(merchant.name)}
    </span>
  )
}
