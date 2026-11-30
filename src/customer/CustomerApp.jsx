import { useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes } from 'react-router'
import AppShell from '../shared/components/AppShell'
import { useAuth } from '../shared/auth/AuthProvider'
import { customerApi } from './api'
import AcceptInvitation from './pages/AcceptInvitation'
import Shop from './pages/Shop'

// Área del customer (/c/*). La tienda sale de la sesión (claim merchantId) y el customer es el uid.

export default function CustomerApp() {
  const { role, merchantId, user } = useAuth()
  const [merchant, setMerchant] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (role !== 'customer') return
    customerApi
      .getMerchant(merchantId)
      .then(setMerchant)
      .catch((e) => setError(e.message))
  }, [role, merchantId])

  const isCustomer = role === 'customer'
  const nav = isCustomer && (
    <NavLink to="/c/shop" className={({ isActive }) => (isActive ? 'tab active' : 'tab')}>
      Tienda
    </NavLink>
  )

  return (
    <AppShell area="Customer" actions={merchant && <strong>{merchant.name}</strong>} nav={nav}>
      {error && <p className="error">{error}</p>}
      <Routes>
        {/* La invitación se abre con cualquier sesión; el backend valida quién puede aceptarla. */}
        <Route path="invitacion/:token" element={<AcceptInvitation />} />
        {isCustomer ? (
          <>
            <Route index element={<Navigate to="shop" replace />} />
            <Route path="shop" element={merchant && <Shop merchant={merchant} customerId={user.uid} />} />
            <Route path="*" element={<Navigate to="/c" replace />} />
          </>
        ) : (
          <Route path="*" element={<Navigate to="/" replace />} />
        )}
      </Routes>
    </AppShell>
  )
}
