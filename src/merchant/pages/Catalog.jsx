import { useCallback, useEffect, useState } from 'react'
import { merchantApi } from '../api'
import { useAction } from '../../shared/hooks/useAction'
import AnchetaCard from '../../shared/components/AnchetaCard'
import { formatCOP } from '../../shared/lib/format'
import { shrinkImage } from '../../shared/lib/image'
import { OCCASIONS } from '../../shared/lib/occasions'

// Flujo 2: registrar anchetas. Una ancheta se arma con productos que tienen stock físico,
// así que aquí también se registran los productos.
export default function Catalog({ merchantId }) {
  const [products, setProducts] = useState([])
  const [anchetas, setAnchetas] = useState([])
  const [loadError, setLoadError] = useState('')

  const load = useCallback(async () => {
    try {
      const [p, a] = await Promise.all([merchantApi.listProducts(merchantId), merchantApi.listAnchetas(merchantId)])
      setProducts(p)
      setAnchetas(a)
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
    }
  }, [merchantId])

  useEffect(() => {
    load()
  }, [load])

  return (
    <>
      {loadError && <p className="error">{loadError}</p>}
      <div className="grid two">
        <ProductSection merchantId={merchantId} products={products} onChange={load} />
        <AnchetaForm merchantId={merchantId} products={products} onChange={load} />
      </div>
      <section className="card">
        <h2>Anchetas registradas</h2>
        {anchetas.length === 0 ? (
          <p className="muted">Todavía no hay anchetas.</p>
        ) : (
          <div className="ancheta-grid">
            {anchetas.map((a) => (
              <AnchetaCard key={a.id} ancheta={a}>
                <AnchetaStatus merchantId={merchantId} ancheta={a} onChange={load} />
                <AnchetaDelete merchantId={merchantId} ancheta={a} onChange={load} />
                <AnchetaOccasions merchantId={merchantId} ancheta={a} onChange={load} />
                <AnchetaImages merchantId={merchantId} ancheta={a} onChange={load} />
              </AnchetaCard>
            ))}
          </div>
        )}
      </section>
    </>
  )
}

function ProductSection({ merchantId, products, onChange }) {
  const [form, setForm] = useState({ name: '', price: '', stock: '' })
  const { busy, error, run } = useAction()

  async function remove(product) {
    if (!window.confirm(`¿Eliminar el producto "${product.name}"?`)) return
    const deleted = await run(() => merchantApi.deleteProduct(merchantId, product.id).then(() => true))
    if (deleted) onChange()
  }

  async function submit(e) {
    e.preventDefault()
    const created = await run(() => merchantApi.createProduct(merchantId, { name: form.name, price: Number(form.price), stock: Number(form.stock) }))
    if (created) {
      setForm({ name: '', price: '', stock: '' })
      onChange()
    }
  }

  return (
    <section className="card">
      <h2>Productos</h2>
      <p className="muted">Cada producto tiene stock físico. Al vender una ancheta se descuenta.</p>
      <form className="form inline" onSubmit={submit}>
        <label className="grow">
          Nombre
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </label>
        <label className="narrow">
          Precio (COP)
          <input
            type="number"
            min="1"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
        </label>
        <label className="narrow">
          Stock
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            required
          />
        </label>
        <button disabled={busy}>{busy ? '…' : 'Agregar'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      {products.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th className="num">Precio</th>
              <th className="num">Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td className="num">{p.price ? formatCOP(p.price) : '—'}</td>
                <td className="num">{p.stock}</td>
                <td className="num"><button type="button" className="ghost" disabled={busy} onClick={() => remove(p)}>Eliminar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  )
}

function AnchetaStatus({ merchantId, ancheta, onChange }) {
  const { busy, error, run } = useAction()
  const status = ancheta.status || 'published'
  const next = status === 'published' ? 'draft' : 'published'
  async function change() {
    if (await run(() => merchantApi.updateAncheta(merchantId, ancheta.id, { status: next }))) onChange()
  }
  return <div>
    <span className="muted">{status === 'draft' ? 'Borrador' : 'Publicada'}</span>{' '}
    <button type="button" className="ghost" disabled={busy} onClick={change}>{status === 'draft' ? 'Publicar' : 'Pasar a borrador'}</button>
    {error && <p className="error">{error}</p>}
  </div>
}

function AnchetaDelete({ merchantId, ancheta, onChange }) {
  const { busy, error, run } = useAction()

  async function remove() {
    if (!window.confirm(`¿Eliminar la ancheta "${ancheta.name}" y sus fotos?`)) return
    const deleted = await run(() => merchantApi.deleteAncheta(merchantId, ancheta.id).then(() => true))
    if (deleted) onChange()
  }

  return (
    <div>
      <button type="button" className="ghost" disabled={busy} onClick={remove}>
        {busy ? 'Eliminando…' : 'Eliminar ancheta'}
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

const EMPTY_ANCHETA = { name: '', description: '', price: '', occasions: [], items: [{ productId: '', quantity: 1 }] }

function AnchetaForm({ merchantId, products, onChange }) {
  const [form, setForm] = useState(EMPTY_ANCHETA)
  const { busy, error, run } = useAction()

  function setItem(index, patch) {
    setForm({ ...form, items: form.items.map((it, i) => (i === index ? { ...it, ...patch } : it)) })
  }

  async function submit(e) {
    e.preventDefault()
    const body = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      occasions: form.occasions,
      items: form.items
        .filter((it) => it.productId)
        .map((it) => ({ productId: it.productId, quantity: Number(it.quantity) })),
    }
    const created = await run(() => merchantApi.createAncheta(merchantId, body))
    if (created) {
      setForm(EMPTY_ANCHETA)
      onChange()
    }
  }

  return (
    <section className="card">
      <h2>Nueva ancheta</h2>
      {products.length === 0 ? (
        <p className="muted">Primero registra productos para poder armar una ancheta.</p>
      ) : (
        <form className="form" onSubmit={submit}>
          <label>
            Nombre
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Descripción
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label>
            Precio (COP)
            <input
              type="number"
              min="1"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
          </label>

          <fieldset>
            <legend>Ocasiones (opcional)</legend>
            <OccasionPicker value={form.occasions} onChange={(occasions) => setForm({ ...form, occasions })} />
            <span className="hint">Tus customers filtran la Tienda por ocasión.</span>
          </fieldset>

          <fieldset>
            <legend>Productos de la ancheta</legend>
            {form.items.map((it, i) => (
              <div className="item-row" key={i}>
                <select value={it.productId} onChange={(e) => setItem(i, { productId: e.target.value })} required>
                  <option value="">— Producto —</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (stock {p.stock})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  aria-label="Cantidad"
                  value={it.quantity}
                  onChange={(e) => setItem(i, { quantity: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="ghost"
                  aria-label="Quitar producto"
                  disabled={form.items.length === 1}
                  onClick={() => setForm({ ...form, items: form.items.filter((_, j) => j !== i) })}
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              className="secondary"
              onClick={() => setForm({ ...form, items: [...form.items, { productId: '', quantity: 1 }] })}
            >
              + Agregar producto
            </button>
          </fieldset>

          {error && <p className="error">{error}</p>}
          <button disabled={busy}>{busy ? 'Guardando…' : 'Registrar ancheta'}</button>
        </form>
      )}
    </section>
  )
}

// Chips para marcar las ocasiones de una ancheta. value es la lista de claves marcadas.
function OccasionPicker({ value, onChange, disabled }) {
  function toggle(key) {
    const next = value.includes(key) ? value.filter((k) => k !== key) : [...value, key]
    // Mismo orden que la lista, como las guarda el backend.
    onChange(OCCASIONS.map((o) => o.key).filter((k) => next.includes(k)))
  }
  return (
    <div className="chips" role="group" aria-label="Ocasiones">
      {OCCASIONS.map((o) => (
        <button
          key={o.key}
          type="button"
          className={value.includes(o.key) ? 'chip active' : 'chip'}
          aria-pressed={value.includes(o.key)}
          disabled={disabled}
          onClick={() => toggle(o.key)}
        >
          {o.emoji} {o.label}
        </button>
      ))}
    </div>
  )
}

// Cambia las ocasiones de una ancheta ya registrada; se guarda con cada clic.
function AnchetaOccasions({ merchantId, ancheta, onChange }) {
  const [value, setValue] = useState(ancheta.occasions ?? [])
  const { busy, error, run } = useAction()

  async function save(next) {
    const previous = value
    setValue(next)
    const updated = await run(() => merchantApi.updateAncheta(merchantId, ancheta.id, { occasions: next }))
    if (updated) onChange()
    else setValue(previous)
  }

  return (
    <details className="ancheta-occasions">
      <summary>Ocasiones{value.length > 0 && ` (${value.length})`}</summary>
      <OccasionPicker value={value} onChange={save} disabled={busy} />
      {error && <p className="error">{error}</p>}
    </details>
  )
}

// Deben coincidir con los límites del backend (internal/platform/photo y internal/anchetas/images.go).
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_IMAGES = 6

function AnchetaImages({ merchantId, ancheta, onChange }) {
  const { busy, error, run } = useAction()
  const images = ancheta.images ?? []

  async function upload(e) {
    const files = [...e.target.files]
    e.target.value = ''
    const ok = await run(async () => {
      if (images.length + files.length > MAX_IMAGES) throw new Error(`Máximo ${MAX_IMAGES} fotos por ancheta`)
      for (const original of files) {
        const f = await shrinkImage(original)
        // El límite aplica a la foto ya reducida, así que se aceptan originales grandes.
        if (f.size > MAX_IMAGE_BYTES) throw new Error(`"${original.name}" pesa más de 5 MB aun reducida`)
        await merchantApi.addAnchetaImage(merchantId, ancheta.id, f)
      }
      return true
    })
    // Aun si una falla, las anteriores ya se subieron: se recarga siempre.
    if (ok || files.length > 1) onChange()
  }

  async function remove(imageId) {
    if (await run(() => merchantApi.removeAnchetaImage(merchantId, ancheta.id, imageId).then(() => true))) onChange()
  }

  return (
    <div className="ancheta-images">
      {images.length > 0 && (
        <ul className="thumbs">
          {images.map((img) => (
            <li key={img.id}>
              <img src={img.url} alt="" loading="lazy" />
              <button
                type="button"
                className="ghost"
                aria-label="Borrar foto"
                disabled={busy}
                onClick={() => remove(img.id)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {images.length < MAX_IMAGES && (
        <label className={busy ? 'upload disabled' : 'upload'}>
          {busy ? 'Subiendo…' : '+ Agregar fotos'}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={busy} onChange={upload} />
        </label>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  )
}
