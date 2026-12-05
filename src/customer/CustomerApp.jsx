import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import AppShell from '../shared/components/AppShell'
import { useAuth } from '../shared/auth/AuthProvider'
import { customerApi } from './api'
import AcceptInvitation from './pages/AcceptInvitation'
import Shop from './pages/Shop'
import { ShopSkeleton } from './components/Feedback'
// Fuentes de la Tienda, servidas desde el propio sitio. Van en el chunk del customer: el panel
// del merchant no las descarga.
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import '@fontsource-variable/plus-jakarta-sans'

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

  // La Tienda es la única pantalla del customer: sin pestañas, la portada presenta la tienda.
  return (
    <AppShell className="shop-app">
      {error && <p className="error">{error}</p>}
      <Routes>
        {/* La invitación se abre con cualquier sesión; el backend valida quién puede aceptarla. */}
        <Route path="invitacion/:token" element={<AcceptInvitation />} />
        {isCustomer ? (
          <>
            <Route index element={<Navigate to="shop" replace />} />
            <Route
              path="shop"
              element={merchant ? <Shop merchant={merchant} customerId={user.uid} /> : !error && <ShopSkeleton />}
            />
            <Route path="*" element={<Navigate to="/c" replace />} />
          </>
        ) : (
          <Route path="*" element={<Navigate to="/" replace />} />
        )}
      </Routes>
    </AppShell>
  )
}
