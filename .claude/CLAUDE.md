# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies (pnpm only — other package managers are blocked)
pnpm install

# Run the landing page dev server
pnpm --filter @workspace/rodar-coffee run dev

# Build everything (typecheck + all packages)
pnpm run build

# Build only the landing page
pnpm --filter @workspace/rodar-coffee run build

# Typecheck (uses composite project references — always run from root)
pnpm run typecheck

# Deploy to Cloudflare Workers
wrangler deploy --assets=./artifacts/rodar-coffee/dist/public
```

## Architecture

This is a **pnpm monorepo** deploying a single-page marketing landing page for Rodar Coffee, a Colombian artisanal coffee brand. The build output is deployed as a Cloudflare Workers static site.

### Workspace layout

```text
artifacts/
  rodar-coffee/      # The landing page (React + Vite + Tailwind v4)
  api-server/        # Express 5 API server (minimal, health-check only)
  mockup-sandbox/    # Design sandbox (not deployed)
lib/
  db/                # Drizzle ORM + PostgreSQL
  api-spec/          # OpenAPI spec + Orval code generation
  api-client-react/  # Generated React Query hooks
  api-zod/           # Generated Zod schemas
scripts/             # Utility scripts
```

### Landing page (`artifacts/rodar-coffee`)

The entire public site is one component: `src/pages/LandingPage.tsx`. It renders five sections (Hero, Story, Product, Process, Contact/CTA) on a single scroll page with no server-side routing.

- **Routing**: wouter — `App.tsx` maps `/` → `LandingPage`, anything else → `NotFound`
- **Animations**: `framer-motion` with `fadeInUp` / `staggerContainer` variants
- **Icons**: `lucide-react` only — do not use emojis or other icon libraries
- **UI components**: shadcn/ui components in `src/components/ui/` (Radix-based)
- **Styling**: Tailwind v4 with CSS-variable–based theming defined in `src/index.css`
- **Fonts**: Inter (sans) + Playfair Display (serif, used for all headings)
- **Images**: imported from `attached_assets/` via the `@assets` path alias

### Path aliases (`vite.config.ts`)

| Alias    | Resolves to                       |
| -------- | --------------------------------- |
| `@`      | `artifacts/rodar-coffee/src`      |
| `@assets`| `attached_assets/` (monorepo root)|

### Deployment

`wrangler.toml` points to `artifacts/rodar-coffee/dist/public` and serves as an SPA (all 404s rewrite to `index.html`).

### TypeScript composite projects

Every package extends `tsconfig.base.json` with `composite: true`. Always typecheck from the root (`pnpm run typecheck`) — running `tsc` inside a single package will fail if upstream packages haven't been built yet.
