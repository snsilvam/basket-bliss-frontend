# Basket Bliss — Frontend (React + Vite)

Una sola app con dos áreas separadas por ruta:

- **`/m` — Merchant:** registro de la tienda, Anchetas, Órdenes (cambia el estado a mano) y
  Customers (invitaciones).
- **`/c` — Customer:** aceptar invitación (`/c/invitacion/:token`) y Tienda (ver anchetas, comprar,
  pagar en Mercado Pago y ver el estado de sus compras, sin poder cambiarlo).

Estados de una orden: Pendiente de pago → Pagada → En progreso → En camino → Entregada. En
**Órdenes** el merchant la avanza un paso o la regresa uno si se equivocó; cada cambio queda en el
historial de la orden.

**Pago:** al dar *Comprar*, se crea la orden y el front pide `.../orders/{orderId}/checkout` y
lleva al customer a la URL de Mercado Pago. Al terminar, Mercado Pago lo regresa a
`/c/shop?pago=aprobado|pendiente|rechazado`, donde se muestra el resultado. La orden pasa a Pagada
cuando el backend recibe el aviso de Mercado Pago, que puede llegar unos segundos después; la
Tienda vuelve a pedir las compras a los 5 s. Las órdenes pendientes tienen **Pagar** en *Mis
compras*, por si el customer cerró la pestaña.

El rol (`merchant` / `customer`) viene en los custom claims del token de Firebase y lo asigna el
backend: al registrar la tienda, o al aceptar el enlace de invitación que genera el merchant.
`/` manda a cada uno a su área; sin rol, ofrece registrar una tienda.

Cada área se carga como un chunk aparte (`React.lazy`), así el customer no descarga el panel del merchant.

```powershell
npm install
npm run dev        # http://localhost:5173
```

Antes de arrancar, copia `.env.example` como `.env.local` y completa la configuración web de
Firebase. El login admite email/contraseña y Google; todas las rutas salvo `/login` piden sesión,
y cada llamada a la API envía el ID token de Firebase en `Authorization: Bearer …`.

En desarrollo, Vite redirige `/api` al backend en `http://localhost:8080`
(se cambia con la variable `API_URL`). Así no hace falta configurar CORS.

```
src/
  main.jsx
  app/                    arranque: router, login e inicio
    App.jsx               rutas /, /m/*, /c/* con carga diferida
    Home.jsx              redirige según el rol
    Login.jsx             email/contraseña y Google
  merchant/               área del merchant — no importa nada de customer/
    MerchantApp.jsx       marco y pestañas; sin rol solo muestra el registro
    api.js                endpoints del merchant
    pages/Onboarding.jsx  flujo 1: registrar la tienda
    pages/Catalog.jsx     flujo 2 (productos + anchetas)
    pages/Customers.jsx   flujo 3: enlace de invitación + lista de customers
    pages/Orders.jsx      flujo 6: órdenes de todos los customers y cambio de estado
  customer/               área del customer — no importa nada de merchant/
    CustomerApp.jsx       marco; la tienda sale del claim merchantId
    pages/AcceptInvitation.jsx  alta del customer por invitación
    api.js                endpoints del customer
    pages/Shop.jsx        flujos 4 y 5 (+ compras del customer)
  shared/                 lo que usan las dos áreas
    api/http.js           cliente HTTP base (adjunta el ID token)
    auth/                 Firebase, AuthProvider/useAuth (con rol), RequireAuth
    components/           AppShell, AnchetaCard, OrderStatusBadge
    hooks/                useAction
    lib/format.js         formato COP/fechas, flujo y nombres de los estados de orden
```

Regla: `merchant/` y `customer/` solo importan de `shared/`, nunca entre sí. Así, si algún día
se separan en dos apps, basta con mover carpetas.

## Despliegue

Flujo de ramas: rama de feature → `main` (integración) → `production` (despliegue). Un push a
`production` ejecuta [`.github/workflows/front-deploy.yml`](.github/workflows/front-deploy.yml),
que hace esto en orden:

1. `npm ci`, revisa que existan las variables `VITE_FIREBASE_*` y corre `npm run build`. Si algo
   falla, no despliega.
2. Se autentica en GCP con Workload Identity Federation. No hay llaves JSON ni secrets.
3. Publica `dist/` en Firebase Hosting (sitio `basket-bliss-515621`,
   https://basket-bliss-515621.web.app) con `firebase-tools deploy --only hosting`. El commit
   queda como mensaje de la versión.

Un push a `main` o a cualquier otra rama no publica nada.

[`firebase.json`](firebase.json) define estas reglas:
- `/api/**` se reescribe hacia el servicio de Cloud Run `basket-bliss-backend` (`us-central1`).
  Así el sitio y la API comparten dominio y no hace falta CORS, igual que con el proxy de Vite
  en desarrollo.
- Cualquier otra ruta (`/m/...`, `/c/...`) sirve `index.html`: el enrutado lo hace React Router.
- `/assets/**` (archivos con hash en el nombre) se cachea un año; el resto se revalida siempre
  (`Cache-Control: no-cache`), así una versión nueva aparece al recargar.

La configuración web de Firebase va como **variables** del repo en GitHub (*Settings → Secrets
and variables → Actions → Variables*): `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`,
`VITE_FIREBASE_PROJECT_ID` y `VITE_FIREBASE_APP_ID`, con los mismos valores de `.env.local`.
No son secretos: la config web de Firebase es pública por diseño.

- **Publicar**: `git push origin main:production`, siempre después del backend si el cambio
  depende de él.
- **Relanzar sin commits**: *Actions → Deploy to Firebase Hosting → Run workflow*, sobre
  `production`.
- **Revertir**: haz `git revert <commit>` en `main` y luego `git push origin main:production`.

La configuración inicial de GCP (APIs, cuentas de servicio y Workload Identity) está en
`scripts/setup-gcp.sh` del repo del backend.
