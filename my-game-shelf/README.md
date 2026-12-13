# My Game Shelf

SPA que muestra mi colección personal de videojuegos como una repisa horizontal de
cajas 3D. Cada caja se abre para ver la portada y los géneros, y hay un buscador por
título y un filtro por géneros.

## Stack

- **Vite 8** + **React 19** + **TypeScript**
- Los datos no vienen de una base de datos: se descargan en tiempo de ejecución desde
  un **CSV publicado en Google Sheets** (`src/service/game-info.service.ts`) y se parsean
  con `csv-parse`. Las URLs no están en el código: viven en el `.env`.
- Tests con **Vitest**, lint con **ESLint** (typescript-eslint + react-hooks).

## Configuración

Las fuentes de datos se definen en `.env` (sin barra final en el CDN):

```
VITE_CSV_URL=https://docs.google.com/spreadsheets/d/e/.../pub?output=csv
VITE_COVERS_CDN=https://cdn.statically.io/gh/eddherna/shelfie-img@1.1.0
```

Para probarlas sin tocar el `.env` compartido, usá `.env.local` (ignorado por git).

## Cómo correrla

Requiere **Node >= 24**.

```bash
npm install      # instala dependencias
npm run dev      # servidor de desarrollo (Vite)
npm run build    # type-check (tsc -b) + build de producción en dist/
npm run lint     # ESLint sobre todo el proyecto
npm test         # Vitest (suite de filterGames)
```

## Portadas

La app pide las portadas al CDN configurado en `VITE_COVERS_CDN`, por id de juego:

```
<VITE_COVERS_CDN>/<id>.webp
```

El id es el de la columna `id` del CSV (`src/service/game-info.service.ts` arma la URL). Si
ese id no está en el CDN, el `<img>` falla y el juego se dibuja sin portada.

## Estructura de carpetas

```
src/
  App.tsx            estado y composición de la página
  components/        Game (caja 3D) y Shelf (repisa horizontal)
  molecules/         SearchInput y GenreComboBox (controles de filtro)
  models/            tipos GameInfo y Shelf + factoría createGameInfo
  service/           descarga y parseo del CSV de Google Sheets
  utils/             filterGames, platformUtils y sus tests
public/              favicon e imágenes estáticas
```
