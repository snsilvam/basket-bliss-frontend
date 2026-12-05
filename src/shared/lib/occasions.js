// Ocasiones con las que el merchant etiqueta sus anchetas; la Tienda las muestra como filtros.
// Las claves y su orden deben coincidir con anchetas.Occasions en el backend
// (internal/anchetas/model.go), que rechaza cualquier otra.
export const OCCASIONS = [
  { key: 'cumpleanos', label: 'Cumpleaños', emoji: '🎂' },
  { key: 'amor-amistad', label: 'Amor y amistad', emoji: '💛' },
  { key: 'dia-madre', label: 'Día de la madre', emoji: '🌷' },
  { key: 'dia-padre', label: 'Día del padre', emoji: '👔' },
  { key: 'navidad', label: 'Navidad', emoji: '🎄' },
  { key: 'aniversario', label: 'Aniversario', emoji: '💍' },
  { key: 'agradecimiento', label: 'Agradecimiento', emoji: '💐' },
]

const BY_KEY = Object.fromEntries(OCCASIONS.map((o) => [o.key, o]))

// Una clave desconocida (por ejemplo, de una versión vieja del front) se muestra tal cual.
export const occasionLabel = (key) => BY_KEY[key]?.label ?? key
export const occasionEmoji = (key) => BY_KEY[key]?.emoji ?? '🎁'
