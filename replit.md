# SubAI.shop

A subscription shop for selling Claude and ChatGPT plans, with a full shopping cart and order management.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/subscription-shop run dev` — run the frontend (port 25838)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + wouter routing
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/db/src/schema/products.ts` — Products table (name, brand, tier, features, price)
- `lib/db/src/schema/orders.ts` — Orders table + cart sessions
- `artifacts/api-server/src/routes/` — Express route handlers (products, cart, orders)
- `artifacts/subscription-shop/src/pages/` — Frontend pages (home, products, cart, orders, checkout)

## Architecture decisions

- Cart is stored in-memory on the server (Map) for simplicity — resets on server restart
- Products are seeded directly into the DB; the admin can add new products via SQL
- Orders store a snapshot of item names/prices as JSONB so order history is immutable
- OpenAPI-first: all API contracts defined in openapi.yaml, frontend uses generated React Query hooks

## Product

- Catalog of Claude and ChatGPT subscription plans (Basic, Pro, Team)
- Shopping cart with quantity controls
- Checkout with name + email form
- Order history with detail views
- Visual brand distinction: Claude = violet, ChatGPT = emerald

## User preferences

- Russian language preferred in conversation

## Gotchas

- Cart is in-memory — clears on API server restart
- Run codegen after any openapi.yaml changes: `pnpm --filter @workspace/api-spec run codegen`
- DB products table uses JSONB for features array

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
