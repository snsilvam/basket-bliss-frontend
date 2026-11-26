# Basket Bliss — Frontend (React + Vite)

Una pestaña por flujo v1: **1. Onboarding**, **2. Anchetas**, **3. Customers**, **4–5. Tienda**.

```powershell
npm install
npm run dev        # http://localhost:5173
```

En desarrollo, Vite redirige `/api` al backend en `http://localhost:8080`
(se cambia con la variable `API_URL`). Así no hace falta configurar CORS.

```
src/
  api.js                 cliente de la API
  lib.js                 formato COP/fechas y hook useAction
  App.jsx                cabecera, selector de merchant y pestañas
  pages/Onboarding.jsx   flujo 1
  pages/Catalog.jsx      flujo 2 (productos + anchetas)
  pages/Customers.jsx    flujo 3
  pages/Shop.jsx         flujos 4 y 5 (+ compras del customer)
  components/AnchetaCard.jsx
```
