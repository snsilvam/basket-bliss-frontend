# Basket Bliss — Frontend (React + Vite)

Una sola app con dos áreas separadas por ruta:

- **`/m` — Merchant:** registro de la tienda, Anchetas y Customers (invitaciones).
- **`/c` — Customer:** aceptar invitación (`/c/invitacion/:token`) y Tienda (ver anchetas y comprar).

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
  customer/               área del customer — no importa nada de merchant/
    CustomerApp.jsx       marco; la tienda sale del claim merchantId
    pages/AcceptInvitation.jsx  alta del customer por invitación
    api.js                endpoints del customer
    pages/Shop.jsx        flujos 4 y 5 (+ compras del customer)
  shared/                 lo que usan las dos áreas
    api/http.js           cliente HTTP base (adjunta el ID token)
    auth/                 Firebase, AuthProvider/useAuth (con rol), RequireAuth
    components/           AppShell, AnchetaCard
    hooks/                useAction
    lib/format.js         formato COP/fechas, estados de orden
```

Regla: `merchant/` y `customer/` solo importan de `shared/`, nunca entre sí. Así, si algún día
se separan en dos apps, basta con mover carpetas.

En producción, el servidor que sirva `dist/` debe devolver `index.html` para cualquier ruta
(`/m/...`, `/c/...`), porque el enrutado lo hace React Router en el navegador.
