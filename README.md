<p align="center">
  <img src="docs/images/hero.png" alt="Jhilko — Send love anywhere in Nepal" width="100%" />
</p>

<h1 align="center">Jhilko <sub>झिल्को</sub></h1>

<p align="center">
  <strong>Send love anywhere in Nepal.</strong><br />
  City-to-city gift delivery — cakes, flowers, hampers — fulfilled by local partners in every city.
</p>

<p align="center">
  <a href="https://jhilko.com.np">jhilko.com.np</a> ·
  <a href="./CLAUDE.md">Architecture</a> ·
  <a href="./PLAN.md">Business plan</a> ·
  <a href="./PHASES.md">Build phases</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white" alt="NestJS 11" />
  <img src="https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-Private-red" alt="License" />
</p>

---

## Why Jhilko?

Most gift platforms serve **diaspora → Kathmandu**. Pathao and Foodmandu stay **within one city**. Jhilko is built for **Nepal to Nepal** — Dharan to Dang, Butwal to Biratnagar — with **vetted local partners** who source and deliver in the recipient's city. No central warehouse. Lower cost. Faster, more personal delivery.

<p align="center">
  <img src="docs/images/features.png" alt="City-to-city delivery, surprise gifts, live tracking" width="100%" />
</p>

| | KoselXpress / diaspora apps | Pathao / Foodmandu | **Jhilko** |
|---|:---:|:---:|:---:|
| Domestic city-to-city | ❌ | ❌ | ✅ |
| Local partner sourcing | ❌ | Partial | ✅ |
| Surprise delivery (SMS confirm) | ❌ | ❌ | ✅ |
| Live GPS tracking | ❌ | ✅ | ✅ |
| eSewa · Khalti · COD | Partial | ✅ | ✅ |

---

## Highlights

- **🎁 Full gift catalog** — Cakes, flowers, chocolates, hampers, mithai, personalized items
- **🏙️ City-scoped catalog** — Products and partners per city; expand coverage city by city
- **🎉 Surprise mode** — Recipient confirms address via SMS link; sender stays secret
- **📍 Live tracking** — Socket.IO GPS pings, animated order tracker, Baato Maps
- **💳 Nepal payments** — eSewa, Khalti, cash on delivery; escrow until delivery confirmed
- **🤝 Partner network** — KYC onboarding, partner dashboard, weekly payouts
- **🛡️ Admin ops** — KPI dashboard, KYC queue, orders, promos, audit logs
- **📱 PWA** — Installable web app (Serwist), offline fallback, push notifications

---

## Architecture

```mermaid
flowchart LR
  subgraph Web["apps/web · Next.js 16"]
    UI[Landing · Shop · Checkout]
    Admin[Admin console]
    Partner[Partner PWA]
  end

  subgraph API["apps/api · NestJS 11"]
    Auth[Phone OTP]
    Orders[Orders + state machine]
    Pay[eSewa · Khalti · COD]
    Track[Socket.IO tracking]
  end

  subgraph Data["Infrastructure"]
    PG[(PostgreSQL)]
    Redis[(Redis)]
    MQ[BullMQ jobs]
  end

  UI --> API
  Admin --> API
  Partner --> Track
  API --> PG
  API --> Redis
  API --> MQ
```

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 16, React 19, Tailwind v4, Motion, TanStack Query, Zustand |
| **Backend** | NestJS 11, Prisma, PostgreSQL 17, Redis 7, BullMQ, Socket.IO |
| **Maps** | Baato Maps (Nepal-local, MapLibre GL) |
| **Payments** | eSewa ePay v2, Khalti KPG-2, COD — settlement in NPR |
| **Monorepo** | pnpm workspaces + Turborepo |

> Full stack decisions, schema, and API contracts: **[CLAUDE.md](./CLAUDE.md)**

---

## Quick start

### Prerequisites

- **Node.js 22** LTS
- **pnpm 9+**
- **Docker** (local Postgres + Redis)

### Setup

```bash
# Clone
git clone https://github.com/Yrajaram112/jhilko.git
cd jhilko

# Install
pnpm install

# Start Postgres (port 5433) + Redis
docker compose up -d

# Environment
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# Database
pnpm db:migrate
pnpm db:seed

# Dev servers — web :3000 · api :4000
pnpm dev
```

### Verify

| URL | Expected |
|-----|----------|
| http://localhost:3000 | Landing page + city selector |
| http://localhost:4000/health | `{ "status": "ok" }` |
| http://localhost:4000/api/v1/cities?active=true | Active cities JSON |
| http://localhost:3000/products?city=butwal | Product catalog |

### Dev credentials (after seed)

| Role | URL | Login |
|------|-----|-------|
| **Admin** | `/admin/login` | `admin@jhilko.com.np` / `Admin123!Jhilko` |
| **Partner** | `/partner/dashboard` | `partner@jhilko.com.np` / `Partner123!Jhilko` |
| **Promo code** | Checkout | `DASHAIN10` (10% off, min Rs. 500) |

OTP in dev: POST `/api/v1/auth/send-otp` with `{ "phone": "9812345678" }` — code prints in the API console when SMS is not configured.

---

## Project structure

```
jhilko/
├── apps/
│   ├── web/          # Next.js 16 — customer, partner, admin UI
│   └── api/          # NestJS 11 — REST + WebSocket + queues
├── packages/
│   └── shared/       # Zod schemas, error codes, order transitions
├── docs/images/      # README assets
├── scripts/k6/       # Load tests
├── docker-compose.yml
├── CLAUDE.md         # Architecture source of truth
└── turbo.json
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start web + API in watch mode |
| `pnpm build` | Production build (all packages) |
| `pnpm lint` | ESLint across monorepo |
| `pnpm typecheck` | TypeScript strict check |
| `pnpm test` | Vitest (API) |
| `pnpm db:migrate` | Prisma migrate dev |
| `pnpm db:seed` | Seed cities, products, admin, partner, promos |

Load test: `k6 run scripts/k6/load-test.js` (requires API on `:4000`).

---

## Covered cities (seed)

| City | Nepali | Status |
|------|--------|--------|
| Butwal | बुटवल | ✅ Active |
| Dharan | धरान | ✅ Active |
| Biratnagar | विराटनगर | ✅ Active |

More cities added as partners onboard. See `/cities` on the web app.

---

## Build status

Phases 0–5 implemented: auth, catalog, checkout & payments, partner KYC & escrow, live tracking & PWA, admin dashboard & promos, legal pages, Sentry hooks.

---

## Environment

Copy from examples — **never commit** `.env` files:

- `apps/api/.env.example` — database, Redis, JWT, payment gateways, SMS, Cloudinary
- `apps/web/.env.example` — API URL, Baato token, Sentry DSN

---

## Contributing

This is a private MVP codebase. For architecture or codegen guidance, start with [CLAUDE.md](./CLAUDE.md) and [PROMPTS.md](./PROMPTS.md).

---

<p align="center">
  <sub>Made with ❤️ in Nepal · <strong>Jhilko</strong> — झिल्को ("spark")</sub>
</p>
