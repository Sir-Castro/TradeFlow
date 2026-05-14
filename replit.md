# TradeFlow — B2B Wholesale E-commerce Platform

A full-stack wholesale B2B e-commerce platform connecting suppliers, manufacturers, distributors, and retailers. Supports multi-role workflows including product catalog, RFQs, quotes, orders, invoices, and shipment tracking.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite, wouter (routing), TanStack Query, Recharts, shadcn/ui

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI source of truth (40+ endpoints)
- `lib/db/src/schema/` — All Drizzle table definitions
- `lib/api-client-react/src/` — Generated React Query hooks + custom fetch
- `lib/api-zod/src/` — Generated Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers (12 modules)
- `artifacts/api-server/src/middleware/auth.ts` — `requireAuth` + `requireRole` middleware
- `artifacts/b2b-platform/src/` — React frontend
- `artifacts/b2b-platform/src/lib/permissions.ts` — Role access matrix + nav config
- `artifacts/b2b-platform/src/pages/unauthorized.tsx` — 403 page

## Architecture decisions

- **Contract-first API**: OpenAPI spec drives both server validation (Zod) and client hooks (React Query) via Orval codegen.
- **Token auth**: Base64 `userId:timestamp` token stored in `localStorage`, sent as `Authorization: Bearer <token>`. `setAuthTokenGetter` in `main.tsx` wires all API calls automatically.
- **RBAC — two layers**: Frontend `ProtectedRoute` checks role before rendering; API middleware `requireRole(...)` enforces the same rules server-side.
- **Role-filtered nav**: `layout.tsx` reads `NAV_ITEMS` from `permissions.ts` and only shows items allowed for the current role.
- **No sessions table**: Stateless token decoded on each request; user role looked up from DB in `requireRole`.

## Product

TradeFlow supports four user roles, each with a scoped experience:

| Role | Key Capabilities |
|------|-----------------|
| **Admin** | Full platform access, all pages |
| **Supplier** | Manage products, respond to RFQs, submit quotes, view orders/invoices/shipments |
| **Retailer / Buyer** | Browse catalog, place orders, create RFQs, review quotes, view suppliers |
| **Logistics** | View orders, update shipment status and events |

### Demo accounts (password: `password123`)
- `admin@tradeflow.com` — Admin
- `supplier@globaltech.com` — Supplier (GlobalTech Industries)
- `buyer@apexretail.com` — Retailer (Apex Retail Group)
- `logistics@skyfreight.com` — Logistics (SkyFreight Solutions)
- `supplier2@eastwest.com` — Supplier (EastWest Trading Co.)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Run `pnpm --filter @workspace/db run push` after changing DB schema files.
- `setAuthTokenGetter` in `main.tsx` must stay — it wires the Bearer token to all API hooks.
- Always test role enforcement via the API; the frontend guard is a UX layer, not the security boundary.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
