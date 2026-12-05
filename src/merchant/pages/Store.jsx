import { useState } from 'react'
import { merchantApi } from '../api'
import { useAction } from '../../shared/hooks/useAction'
import { shrinkImage } from '../../shared/lib/image'

// Deben coincidir con el backend (merchants.MaxTagline y photo.MaxBytes).
const MAX_TAGLINE = 120
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

// Mi tienda: lo que ven los customers en la portada de la Tienda (eslogan, WhatsApp, logo y
// foto de portada). Todo es opcional.
export default function Store({ merchant, onChange }) {
  return (
    <div className="grid two">
      <ProfileForm merchant={merchant} onChange={onChange} />
      <section className="card">
        <h2>Fotos de la portada</h2>
        <p className="muted">
          La portada es la foto grande detrás del nombre de tu tienda; sin ella, se ve un collage con las fotos de tus
          anchetas. El logo aparece junto al nombre.
        </p>
        <StorePreview merchant={merchant} />
        <div className="store-images">
          <BrandingImage merchant={merchant} kind="cover" label="Foto de portada" onChange={onChange} />
          <BrandingImage merchant={merchant} kind="logo" label="Logo" onChange={onChange} />
        </div>
      </section>
    </div>
  )
}

function ProfileForm({ merchant, onChange }) {
  const [form, setForm] = useState({ tagline: merchant.tagline ?? '', whatsapp: merchant.whatsapp ?? '' })
  const [saved, setSaved] = useState(false)
  const { busy, error, run } = useAction()

  async function submit(e) {
    e.preventDefault()
    setSaved(false)
    const updated = await run(() => merchantApi.updateMerchant(merchant.id, form))
    if (updated) {
      setForm({ tagline: updated.tagline ?? '', whatsapp: updated.whatsapp ?? '' })
      setSaved(true)
      onChange(updated)
    }
  }

  return (
    <section className="card">
      <h2>Mi tienda</h2>
      <p className="muted">Así se presenta {merchant.name} a tus customers en la Tienda.</p>
      <form className="form" onSubmit={submit}>
        <label>
          Eslogan
          <input
            value={form.tagline}
            maxLength={MAX_TAGLINE}
            placeholder="Una frase corta sobre tus anchetas"
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          />
          <span className="hint">
            {form.tagline.length}/{MAX_TAGLINE} · Sale debajo del nombre de la tienda.
          </span>
        </label>
        <label>
          WhatsApp
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="57 300 123 4567"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
          />
          <span className="hint">
            Con el indicativo del país. Tus customers verán un botón para escribirte. Déjalo vacío para no mostrarlo.
          </span>
        </label>
        {error && <p className="error">{error}</p>}
        {saved && !error && <p className="notice">Guardado. Tus customers ya lo ven en la Tienda.</p>}
        <button disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
      </form>
    </section>
  )
}

function BrandingImage({ merchant, kind, label, onChange }) {
  const { busy, error, run } = useAction()
  const url = kind === 'logo' ? merchant.logoUrl : merchant.coverUrl

  async function upload(e) {
    const original = e.target.files[0]
    e.target.value = ''
    if (!original) return
    const updated = await run(async () => {
      const file = await shrinkImage(original)
      // El límite aplica a la foto ya reducida, así que se aceptan originales grandes.
      if (file.size > MAX_IMAGE_BYTES) throw new Error(`"${original.name}" pesa más de 5 MB aun reducida`)
      return merchantApi.setMerchantImage(merchant.id, kind, file)
    })
    if (updated) onChange(updated)
  }

  async function remove() {
    const updated = await run(() => merchantApi.removeMerchantImage(merchant.id, kind))
    if (updated) onChange(updated)
  }

  return (
    <div className="store-image">
      <strong>{label}</strong>
      <div className="store-image-actions">
        <label className={busy ? 'upload disabled' : 'upload'}>
          {busy ? 'Subiendo…' : url ? 'Cambiar' : '+ Subir'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={upload} />
        </label>
        {url && (
          <button type="button" className="ghost" disabled={busy} onClick={remove}>
            Quitar
          </button>
        )}
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

// Vista previa simple de la portada; la Tienda real tiene más detalle.
function StorePreview({ merchant }) {
  return (
    <div
      className={merchant.coverUrl ? 'store-preview has-cover' : 'store-preview'}
      style={merchant.coverUrl ? { backgroundImage: `url("${merchant.coverUrl}")` } : undefined}
    >
      <div className="store-preview-body">
        {merchant.logoUrl ? (
          <img className="store-preview-logo" src={merchant.logoUrl} alt="" />
        ) : (
          <span className="store-preview-logo mono">{merchant.name.slice(0, 2).toUpperCase()}</span>
        )}
        <strong>{merchant.name}</strong>
        {merchant.tagline && <span>{merchant.tagline}</span>}
      </div>
    </div>
  )
}
