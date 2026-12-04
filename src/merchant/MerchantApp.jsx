import { useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes } from 'react-router'
import AppShell from '../shared/components/AppShell'
import { useAuth } from '../shared/auth/AuthProvider'
import { merchantApi } from './api'
import Onboarding from './pages/Onboarding'
import Catalog from './pages/Catalog'
import Customers from './pages/Customers'
import Orders from './pages/Orders'
import Store from './pages/Store'

// Área del merchant (/m/*). El merchant sale de la sesión (claim merchantId).

const TABS = [
  { path: 'catalog', label: 'Anchetas' },
  { path: 'orders', label: 'Órdenes' },
  { path: 'customers', label: 'Customers' },
  { path: 'store', label: 'Mi tienda' },
]

export default function MerchantApp() {
  const { role, merchantId } = useAuth()
  const [merchant, setMerchant] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (role !== 'merchant') return
    merchantApi
      .getMerchant(merchantId)
      .then(setMerchant)
      .catch((e) => setError(e.message))
  }, [role, merchantId])

  if (role === 'customer') return <Navigate to="/c" replace />

  // Sin rol: lo único que puede hacer aquí es registrar su tienda.
  if (role !== 'merchant') {
    return (
      <AppShell area="Merchant">
        <Routes>
          <Route path="registro" element={<Onboarding />} />
          <Route path="*" element={<Navigate to="/m/registro" replace />} />
        </Routes>
      </AppShell>
    )
  }

  const nav = TABS.map((t) => (
    <NavLink key={t.path} to={`/m/${t.path}`} className={({ isActive }) => (isActive ? 'tab active' : 'tab')}>
      {t.label}
    </NavLink>
  ))

  return (
    <AppShell area="Merchant" actions={merchant && <strong>{merchant.name}</strong>} nav={nav}>
      {error && <p className="error">{error}</p>}
      <Routes>
        <Route index element={<Navigate to="catalog" replace />} />
        <Route path="catalog" element={<Catalog merchantId={merchantId} />} />
        <Route path="orders" element={<Orders merchantId={merchantId} />} />
        <Route path="customers" element={<Customers merchantId={merchantId} />} />
        <Route path="store" element={merchant && <Store merchant={merchant} onChange={setMerchant} />} />
        <Route path="*" element={<Navigate to="/m" replace />} />
      </Routes>
    </AppShell>
  )
}
