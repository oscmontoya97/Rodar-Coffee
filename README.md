# Rodar Coffee — sitio

Landing moderna para Rodar Coffee (React, Vite, Tailwind, componentes Radix).

## Requisitos

- [Node.js](https://nodejs.org/) (versión LTS recomendada)
- [pnpm](https://pnpm.io/) (el workspace exige `pnpm`; `npm install` está bloqueado en la raíz)

## Instalación

En la raíz del repositorio:

```bash
pnpm install
```

## Desarrollo

Levantar el sitio del landing:

```bash
pnpm --filter @workspace/rodar-coffee dev
```

Abre la URL que muestre Vite (por defecto suele ser `http://localhost:5173`).

## Build

Compilar el landing:

```bash
pnpm --filter @workspace/rodar-coffee build
```

Salida en `artifacts/rodar-coffee/dist/`.

## Estructura

- **`artifacts/rodar-coffee/`** — aplicación del landing (entrada principal del sitio público).
- Otros paquetes bajo `artifacts/`, `lib/` y `scripts/` forman parte del workspace compartido.

## Licencia

MIT (ver `package.json` en la raíz).
