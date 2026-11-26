import { useEffect, useState } from 'react'
import { api } from './api'
import Onboarding from './pages/Onboarding'
import Catalog from './pages/Catalog'
import Customers from './pages/Customers'
import Shop from './pages/Shop'

const TABS = [
  { id: 'onboarding', label: '1. Onboarding' },
  { id: 'catalog', label: '2. Anchetas' },
  { id: 'customers', label: '3. Customers' },
  { id: 'shop', label: '4–5. Tienda' },
]

const STORAGE_KEY = 'basket-bliss.merchantId'

function readStoredMerchant() {
  try {
    return localStorage.getItem(STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

function storeMerchant(id) {
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // sin localStorage la app funciona igual, solo no recuerda el merchant
  }
}

export default function App() {
  const [merchants, setMerchants] = useState([])
  const [merchantId, setMerchantId] = useState('')
  const [tab, setTab] = useState('onboarding')
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .listMerchants()
      .then((list) => {
        setMerchants(list)
        const stored = readStoredMerchant()
        if (list.some((m) => m.id === stored)) {
          setMerchantId(stored)
          setTab('shop')
        }
      })
      .catch((e) => setError(e.message))
  }, [])

  function selectMerchant(id) {
    setMerchantId(id)
    storeMerchant(id)
    setTab(id ? 'catalog' : 'onboarding')
  }

  function onMerchantCreated(merchant) {
    setMerchants((prev) => [...prev, merchant])
    selectMerchant(merchant.id)
  }

  const merchant = merchants.find((m) => m.id === merchantId)

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          Basket Bliss
        </div>
        <label className="merchant-picker">
          <span>Merchant</span>
          <select value={merchantId} onChange={(e) => selectMerchant(e.target.value)}>
            <option value="">— Elige un merchant —</option>
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </header>

      <nav className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t.id === tab ? 'tab active' : 'tab'}
            disabled={t.id !== 'onboarding' && !merchantId}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="content">
        {error && <p className="error">{error}</p>}
        {tab === 'onboarding' && (
          <Onboarding
            merchants={merchants}
            currentId={merchantId}
            onCreated={onMerchantCreated}
            onSelect={selectMerchant}
          />
        )}
        {merchant && tab === 'catalog' && <Catalog key={merchant.id} merchantId={merchant.id} />}
        {merchant && tab === 'customers' && <Customers key={merchant.id} merchantId={merchant.id} />}
        {merchant && tab === 'shop' && <Shop key={merchant.id} merchant={merchant} />}
      </main>
    </div>
  )
}
