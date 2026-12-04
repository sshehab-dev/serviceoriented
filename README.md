# NovaCart SOA — CS425 Service-Oriented System

Complete Service-Oriented Architecture (SOA) E-Commerce & Live Order Tracking platform built for **CS425: Service-Oriented Computing**.

## System Components

| Component | Port | Database | Role |
| :--- | :--- | :--- | :--- |
| `apps/frontend` | `3100` | — | Next.js 15 App Router (SSG `/about`, ISR `/catalog`, SSR `/orders`, CSR + WS `/track`) |
| `services/api-gateway` | `3000` | — | Shared API Gateway (`/api/*` proxy + `/api/health`) |
| `services/auth-service` | `3001` | `novacart_auth` | Shared JWT Auth & RBAC service |
| `services/orders-service` | `3002` | `novacart_orders` | **Student Service 1** — Order orchestration + Teammate Inventory integration |
| `services/notifications-service` | `3003` | `novacart_notifications` | **Student Service 2** — Persistent alerts + **WebSockets** (`Socket.IO`) |
| `services/inventory-service` | `3004` | `novacart_inventory` | Teammate integration service (Catalog + stock reserve/release) |

## Quick Start (Local)

```powershell
# 1. Install dependencies across all 6 packages
npm run install:all

# 2. Build all NestJS services & Next.js frontend
npm run build:all

# 3. Start full stack (with in-memory MongoDB fallback if no local mongod is running)
npm run start:memory
```

Then open **http://localhost:3100** (Demo login: `customer@novacart.dev` / `Customer123!` or `admin@novacart.dev` / `Admin123!`).

## Automated E2E Verification

With the stack running (`npm run start:memory` or `docker compose up`):
```powershell
npm run verify:e2e
```

## Full Individual Student Documentation

See [docs/DOCUMENTATION.md](./docs/DOCUMENTATION.md) for all 10 required CS425 documentation sections (architecture diagram, endpoints, schemas, WebSocket flow, Next.js rendering matrix, NestJS building blocks table, integration details, deployment guide, and testing steps).
