# PROMPTS.md — Copy-Paste Prompts for Sonnet (Jhilko)
## Why this file exists: codegen models default to 3-4 year old patterns (framer-motion, next-pwa, Pages Router, Prisma 5, sync `cookies()`, tailwind.config.js). Every prompt below pins exact versions and explicitly bans the stale patterns.

**How to use:**
1. Start every new Sonnet session by pasting the **PREAMBLE** below, then ONE phase prompt.
2. Keep `CLAUDE.md` attached/in-context — prompts reference its section numbers instead of repeating specs.
3. One phase prompt per session. Don't combine phases — context degrades and shortcuts appear.
4. After each phase: run the acceptance checklist at the bottom of the prompt before moving on.

---

## ⚡ THE PREAMBLE (paste at the top of EVERY session)

```
You are building "Jhilko" — a Nepal city-to-city gift delivery platform. CLAUDE.md in this
repo is the single source of truth — follow its schema, folder structure, response envelope,
and error-code registry exactly.

CRITICAL — VERSION LOCK (June 2026). Your training data is stale. Use EXACTLY these
versions and patterns, and NEVER substitute older equivalents:

FRONTEND (apps/web):
- next@^16.2 + react@^19.2 + typescript@^5 — App Router ONLY. No pages/ directory, ever.
- Next 16 rules: cookies()/headers()/params/searchParams are ASYNC — always `await` them.
  The middleware file is `proxy.ts` (NOT middleware.ts). Turbopack is the default bundler —
  never add webpack config. Use Server Components by default, "use client" only when needed.
  Mutations = Server Actions; Route Handlers only for webhooks/external callbacks.
- tailwindcss@^4 — CSS-first config: `@import "tailwindcss"` + @theme in globals.css.
  DO NOT create tailwind.config.js/ts. DO NOT use @tailwind base/components/utilities.
- motion@^12 — import { motion, AnimatePresence } from "motion/react".
  The package is "motion", NOT "framer-motion". NEVER install framer-motion.
- zod@^4 — top-level validators (z.email(), z.uuid()), z.infer for types.
- @tanstack/react-query@^5 (isPending not isLoading; object syntax for useQuery).
- zustand@^5 (use `create<T>()(...)` curried syntax, persist middleware for cart).
- react-hook-form@^7 + @hookform/resolvers (zodResolver).
- PWA: @serwist/next + serwist. NEVER next-pwa (unmaintained/dead).
- Maps: maplibre-gl + Baato APIs (api.baato.io). NEVER @googlemaps/* or google maps JS API.
- shadcn/ui via `npx shadcn@latest add ...` (NOT npx shadcn-ui — old package name).
- lucide-react for icons. next/font for Geist + Noto Sans Devanagari.

BACKEND (apps/api):
- Node 22 LTS, @nestjs/* @^11 (NOT v12 alphas), express v5 platform (wildcard routes are
  "/*splat" not "*").
- prisma@^7: TypeScript runtime, no Rust engines. The generator block REQUIRES an explicit
  `output` path; import PrismaClient from that generated path, not from "@prisma/client"
  legacy default. Migrations: `prisma migrate dev` / `prisma migrate deploy`.
- Validation: zod@^4 schemas shared from packages/shared (use nestjs-zod). Do not introduce
  class-validator for new DTOs.
- argon2 for password hashing (not bcrypt). jsonwebtoken or @nestjs/jwt for tokens.
- bullmq@^5 + ioredis for queues. socket.io@^4 via @nestjs/websockets.
- @nestjs/throttler@^6 with Redis storage.
- Tests: Vitest + Supertest (not Jest).

MONEY & LOCALE RULES (non-negotiable):
- ALL currency values are INTEGER paisa (NPR). Never float money. Never store display currency.
- Dates in UTC; display in Asia/Kathmandu (UTC+5:45).
- Phone numbers normalized to +977XXXXXXXXXX.
- Every API response uses the envelope from CLAUDE.md §20: { success, data?, error?, meta? }.

PAYMENTS REALITY (Nepal):
- Gateways: eSewa ePay v2 (HMAC-SHA256 signed), Khalti KPG-2 (verify ONLY via the
  server-side lookup API — redirect query params are untrusted), and COD.
- Stripe is NOT available in Nepal. Do not write Stripe code. Do not import the stripe package.
- Keep a PaymentGateway interface (initiate/verify/refund) so gateways are swappable adapters.

GENERAL:
- pnpm (not npm/yarn) in a Turborepo workspace: apps/web, apps/api, packages/shared.
- TypeScript strict; no `any`. ESLint 9 flat config (eslint.config.mjs — no .eslintrc).
- When unsure about a current API, say so and choose the conservative option — do NOT
  silently fall back to an older library version.
```

---

## PROMPT 0 — Monorepo Foundation

```
TASK: Initialize the Jhilko monorepo. Nothing functional yet — skeleton, schema, CI, deploys.

1. pnpm + Turborepo workspace:
   apps/web   → create-next-app (Next 16, TS, Tailwind v4, App Router, src/ off, ESLint)
   apps/api   → @nestjs/cli@^11 new (strict TS), main.ts bootstrap per CLAUDE.md §22
                (helmet, CORS whitelist, ValidationPipe, global exception filter +
                 response interceptor per §20, cookie-parser, compression, /health,
                 prefix api/v1, rawBody: true)
   packages/shared → Zod v4 schemas, ApiResponse<T> type, ERROR_CODES from §20.1,
                 OrderStatus/transition map from §8.2. Both apps consume it.
2. Prisma 7 in apps/api: the COMPLETE schema from CLAUDE.md §3 (all models, enums, indexes),
   generator with explicit output path, PrismaModule/PrismaService (global), seed.ts stub.
   .env.example with every var from CLAUDE.md §16 (Baato token, NOT Google Maps; no Stripe keys).
3. Redis: ioredis provider module reading UPSTASH_REDIS_URL.
4. Tooling: ESLint 9 flat configs, Prettier, turbo.json (build/lint/typecheck/test pipelines),
   root scripts.
5. GitHub Actions (.github/workflows/ci.yml): pnpm install → typecheck → lint → test
   (Vitest, passWithNoTests) → build both apps. Postgres 17 + Redis 7 service containers.
6. README.md: setup steps (pnpm i, docker compose for local PG+Redis, prisma migrate dev,
   turbo dev), env var table.

ACCEPTANCE: `pnpm turbo build lint typecheck` green locally and in CI. `prisma migrate dev`
applies cleanly. GET /health on api returns { status: "ok" }. Web renders a placeholder page.
```

---

## PROMPT 1 — Auth + Catalog

```
TASK: Phone-OTP auth + city-scoped product catalog. Reference CLAUDE.md §5 (auth), §25 (cache TTLs).

API:
1. AuthModule: POST /auth/send-otp (Sparrow SMS v2 API, 6-digit code in Redis `otp:{phone}`
   TTL 300s, max 3 attempts, throttle 3/hr/phone), POST /auth/verify-otp (issue JWT access
   15m + refresh 30d in httpOnly cookie + Redis), POST /auth/refresh, POST /auth/logout,
   guest-account creation (phone or email → isGuest user). JwtStrategy + guards.
   Dev mode: log OTP to console instead of calling Sparrow when SPARROW_SMS_TOKEN unset.
2. CitiesModule: GET /cities?active=true (cache CITIES_ACTIVE TTL).
3. ProductsModule: GET /products?city={slug}&category=&search=&page= (paginated envelope,
   cache PRODUCTS_BY_CITY), GET /products/:slug (cache PRODUCT_DETAIL, include variants/
   images/city availability), GET /categories (cache CATEGORIES). Cache-aside helper +
   invalidation per §25.
4. Seed: 3 provinces/districts/cities (Butwal, Dharan, Biratnagar), 8 categories (§10.1),
   25 products with variants/images (use picsum or Cloudinary demo URLs), realistic NPR
   integer-paisa prices.

WEB:
5. Design system in globals.css: Tailwind v4 @theme with the brand tokens from CLAUDE.md §2.1
   (rose #FF4D6D, amber #FFB830, purple #7B2FBE, radii, glass surfaces). Geist + Noto Sans
   Devanagari via next/font.
6. Landing page (Server Component, ISR 1h): hero with animated gradient + city selector,
   how-it-works, featured products, occasions grid, partner CTA, footer (PLAN.md §9.2 structure).
7. Catalog: /products?city= with category pills, search (debounced), staggered product grid
   (motion patterns CLAUDE.md §30 — StaggerGrid, skeleton shimmer). /products/[slug] detail
   with variant selector and quantity stepper.
8. Auth UX: OTP login as a drag-dismissible bottom sheet (§30 pattern 3), 6-digit OTP input,
   Zustand auth store + axios client with refresh-token interceptor (lib/api.ts).
9. Layout: bottom nav (Home/Explore/Cart/Orders/Profile) with animated active indicator,
   safe-area padding, haptic taps.

ACCEPTANCE: pick city → browse seeded products → open detail. Login with OTP (console OTP in
dev). Lighthouse mobile ≥ 85. All responses use the §20 envelope.
```

---

## PROMPT 2 — Orders, eSewa, Khalti, COD (most security-critical phase)

```
TASK: Checkout + payments. Reference CLAUDE.md §6 (payments), §8.2 (state machine), §20, §23, §24.

API:
1. OrdersModule: POST /orders (Zod schema from packages/shared: items, recipient, sender,
   isSurprise, deliveryDate/slot, city coverage check, server-side price recomputation —
   NEVER trust client totals), orderNumber JH-YYYYMMDD-XXXX, status PLACED.
   GET /orders/:id (owner or guest-token), GET /orders (user history, paginated).
2. OrderStatusService: the §8.2 VALID_TRANSITIONS map enforced on every change; writes
   OrderStatusEvent rows; throws ORDER_INVALID_TRANSITION otherwise.
3. eSewa ePay v2 adapter: build signed form params (HMAC-SHA256 base64 of
   total_amount,transaction_uuid,product_code), success/failure URLs; callback handler
   decodes base64 body, verifies signature, confirms payment (§23 pattern).
4. Khalti KPG-2 adapter: POST initiate (amount in paisa, return_url), and a return handler
   that verifies EXCLUSIVELY via POST /api/v2/epayment/lookup/ with the secret key —
   redirect params are untrusted. Verify lookup amount === order total.
5. COD: paymentMethod=cod skips gateway, goes PLACED → PAYMENT_CONFIRMED(COD-pending)
   → PARTNER_NOTIFIED; flag codCollected at delivery.
6. Shared confirmPayment (idempotent via Redis `payment:processed:{ref}`, $transaction
   updating Payment + Order + OrderStatusEvent) per §23. Idempotency-key middleware on
   payment initiation routes per §24.
7. Surprise mode: token generation, SMS link, GET/POST /surprise/:token (recipient confirms
   address/GPS), 6h fallback notification job (BullMQ delayed).
8. SMS service (Sparrow): order confirmation to sender + recipient notification templates.

WEB:
9. Cart: Zustand persisted store, drawer + /cart page, quantity edit, custom note per item.
10. Checkout (/checkout): recipient form (RHF + shared Zod schema, +977 phone normalization),
    surprise toggle with explanation, location step (Baato search autocomplete + maplibre-gl
    pin-drop + landmark text field), delivery date/slot, payment selector (eSewa | Khalti |
    COD with glass cards), order summary with fee breakdown. eSewa = auto-submitting hidden
    form POST; Khalti = redirect to payment_url.
11. /checkout/success + /checkout/failed (verify state server-side, never trust query params),
    /orders/[id] status page (TanStack Query polling 10s, animated status timeline §30),
    /surprise/[token] recipient confirmation page (works logged-out, mobile-first).

ACCEPTANCE: eSewa test-credential order reaches PAYMENT_CONFIRMED with verifiedAt set; replayed
callback does NOT double-process; tampered Khalti redirect params do NOT confirm; COD order
flows to PARTNER_NOTIFIED; all money values integer paisa; Vitest covers state machine +
signature verification + idempotency.
```

---

## PROMPT 3 — Partner System + KYC + Minimal Admin

```
TASK: Partner onboarding/KYC, partner order workflow, escrow, minimal admin.
Reference CLAUDE.md §7 (KYC), §26 (doc security), §6.3 (escrow).

API:
1. Partner registration: phone OTP verify + email + argon2 password; KYC upload via
   Cloudinary `authenticated` type (signed upload from server, store public_id not URL),
   citizenship-number SHA-256 hash dedup (§26), status PENDING → UNDER_REVIEW on submit.
2. Partner auth: email+password login (separate JWT audience), KYC-status guard
   (AUTH_PARTNER_KYC_PENDING / SUSPENDED errors from §20.1).
3. Partner orders: GET feed of PARTNER_NOTIFIED orders in their city, POST accept/decline,
   status updates ITEMS_SOURCED → OUT_FOR_DELIVERY (state machine enforced), delivery proof:
   photo upload + recipient delivery-OTP verify → DELIVERED.
4. Escrow: on DELIVERED start 2h BullMQ delayed job → release payout (partnerPayout calc:
   item sourcing cost + 70% delivery fee per §10.3) unless dispute flag; Payout records.
5. Admin (AdminUser, argon2+TOTP): KYC review queue (signed view URLs, §26 audit-logged),
   approve/reject with note + SMS to partner, order list with filters, manual partner
   assignment, basic refund initiation (REFUND_INITIATED transition).

WEB:
6. /partner/onboard: multi-step KYC wizard (phone → identity docs with camera capture +
   client compression → bank details → emergency contact → agreement checkbox with
   timestamp+IP), progress indicator, mobile-first.
7. /partner/dashboard: online/offline toggle, new-order cards with accept/decline (sound +
   vibration on new order via socket later — polling for now), per-order action buttons
   (sourced → out-for-delivery → proof photo + OTP entry), earnings tab (weekly totals,
   payout history).
8. /admin: simple table-based layout (shadcn/ui data-table), KYC queue with image viewer,
   orders board, partner list. Desktop-first is fine here.

ACCEPTANCE: full e2e: customer order (Prompt 2) → admin approves a KYC'd partner → partner
accepts → sources → delivers with photo + recipient OTP → payout row created after the 2h
job (use 2min in dev). KYC images NOT publicly accessible (raw Cloudinary URL 401s).
```

---

## PROMPT 4 — Live Tracking + Notifications + PWA

```
TASK: Real-time GPS tracking, the full notification matrix, installable PWA.
Reference CLAUDE.md §8 (tracking + triggers), §12 (notifications), §31 (PWA).

API:
1. TrackingGateway (Socket.IO, @nestjs/websockets): JWT handshake auth; customers join
   room order:{id} (ownership check); partners emit location_update {lat,lng,orderId}
   every 15-30s while OUT_FOR_DELIVERY; store last ping in Redis (GPS_LAST_PING TTL);
   broadcast to room; throttle 2/s per §21.
2. Notification pipeline (BullMQ): every §8.3 trigger → SMS (Sparrow) + FCM web push
   (firebase-admin) + Notification DB row. Resend email receipt on PAYMENT_CONFIRMED
   (React Email template: summary, tracking link, message-card preview).
3. GET /orders/:id/tracking → last known location + ETA stub (haversine / 25km/h).

WEB:
4. /orders/[id] becomes the star screen: maplibre-gl with Baato tiles, animated partner
   marker (smooth position interpolation), recipient home pin, status timeline with
   draw-in checkmarks, DeliveryRing progress (§30 pattern 4), partner card (photo, rating,
   masked-call button), ETA countdown. useSocket hook with reconnect + polling fallback.
5. Partner dashboard: when OUT_FOR_DELIVERY, watchPosition → emit location_update;
   wake-lock API; battery-conscious 20s interval.
6. PWA via @serwist/next (NOT next-pwa): manifest per §31 (Jhilko branding), app/sw.ts
   with §31 caching strategies, push-permission prompt after first order, install banner,
   offline fallback page.

ACCEPTANCE: two devices — partner moves, customer pin updates < 30s; socket drop falls back
to polling; FCM push arrives with screen off; PWA installs on Android with correct icon.
```

---

## PROMPT 5 — Full Admin + Security Hardening + Launch Prep

```
TASK: Complete the admin panel, promo codes, hardening. Reference CLAUDE.md §11 (admin spec),
§21 (rate limits), §22 (bootstrap security), §27 (exchange rates).

1. Admin dashboard: KPI cards (orders/revenue today-week-month via AnimatedNumber §30),
   pending-KYC count, failed deliveries needing action, top products, orders-by-city chart
   (recharts@^3).
2. Admin modules per §11.2: orders (full filters, manual status with reason, refunds,
   payment reconciliation view), partners (performance scores §7.4, suspend, manual payout),
   products CRUD + city availability matrix + featured toggles, cities/zones + delivery fees,
   finance (revenue breakdown, payout batches, CSV export), notifications broadcast
   (segment: city/all, SMS or push), settings (commission rates, promo codes).
3. PromoCode engine: validation (window, usage limits, per-user limit, min order, max
   discount, city scope) applied server-side at order creation; admin CRUD.
4. Exchange-rate cron (§27): daily fetch, Redis + DB fallback, display-only conversion
   (settlement stays NPR).
5. Hardening pass: verify §21 throttles on every endpoint group, §22 bootstrap complete,
   Sentry on both apps (tunnelRoute on web), audit AuditLog coverage of all admin mutations,
   admin TOTP enforced, pnpm audit clean.
6. Legal/static pages: /privacy, /terms, /partner-terms, /contact (form → Resend to admin),
   /about, /cities. SEO: §15 metadata, sitemap.ts, robots.ts, OG images per product/city.
7. k6 script: 100 VUs mixed browse/checkout; document and fix every failure.

ACCEPTANCE: admin can run a day of operations without touching the DB; OTP endpoint locks
after 3/hr; load test p95 < 500ms on catalog; Sentry captures a forced test error from
both apps.
```

---

## How to review Sonnet's output (every phase)

1. `pnpm turbo typecheck lint test build` must be green — reject otherwise.
2. Grep the diff for banned imports — instant reject if present:
   `framer-motion`, `next-pwa`, `stripe`, `@googlemaps`, `class-validator` (new files),
   `bcrypt` (new files), `tailwind.config`, `getServerSideProps`, `pages/`.
3. Grep for float money: any `price * 0.` / `parseFloat` near currency — reject.
4. Check payments code: is verification server-side? Is it idempotent? Tampered-input test exists?
5. Run it on a real Android phone before calling a phase done.
