# PHASES.md — Jhilko Build Phases
## The execution order. Each phase has a hard exit criterion — do not start the next phase until it is met.

> Stack (verified June 2026): Next.js 16.2.x + React 19.2.x, NestJS 11.1.x, Prisma 7,
> PostgreSQL 17 (Neon), Redis (Upstash), Node 22 LTS, Tailwind v4, Zod 4, Motion 12,
> Serwist PWA, Baato Maps, eSewa + Khalti + COD.
> See CLAUDE.md for full architecture. See PROMPTS.md for the codegen prompts per phase.

---

## PHASE 0 — Foundation (Week 1)
**Goal:** Monorepo that deploys empty apps with green CI.

- pnpm workspace + Turborepo: `apps/web` (Next.js 16), `apps/api` (NestJS 11), `packages/shared` (Zod schemas + TS types + error codes)
- Prisma 7 schema (full schema from CLAUDE.md §3) migrated to Neon
- Upstash Redis connected; health checks on both apps
- ESLint 9 flat config + Prettier + TypeScript strict everywhere
- GitHub Actions: typecheck + lint + test + build on every PR
- Railway (api) + Vercel Hobby (web, dev only) preview deploys from `staging`

**Exit criterion:** `git push` → CI green → both apps live at staging URLs returning `/health` OK.

---

## PHASE 1 — Auth + Catalog (Weeks 2-3)
**Goal:** A user in Dharan can browse real products for their city.

- API: Phone OTP via Sparrow SMS (Redis-stored, 5-min TTL, 3/hr rate limit), JWT access (15m) + refresh (30d, httpOnly cookie), guest accounts
- API: Cities (active only), Categories, Products-by-city, Product detail — all Redis cached (TTLs from CLAUDE.md §25)
- Seed script: 3 cities (Butwal, Dharan, Biratnagar), 8 categories, 25+ products with variants
- Web: Landing page (hero, how-it-works, city selector, featured products, partner CTA)
- Web: City-scoped catalog, category filter, product detail with variants, OTP login bottom-sheet
- Web: Bottom nav, page transitions, skeleton loaders (patterns from CLAUDE.md §30)

**Exit criterion:** Lighthouse mobile ≥ 85; full browse flow works on a real Android phone.

---

## PHASE 2 — Orders + Payments (Weeks 4-6) ← THE CRITICAL PHASE
**Goal:** A real order paid with real NPR, recorded correctly, idempotently.

- API: Cart→Order creation (Zod-validated, city coverage check, NPR integer paisa everywhere)
- API: Order state machine with enforced transitions (CLAUDE.md §8.2) + OrderStatusEvent audit trail
- API: eSewa ePay v2 (HMAC signed form + callback signature verification)
- API: Khalti KPG-2 (initiate + **lookup-API verification — never trust redirect params**)
- API: COD flow (no payment, straight to PARTNER_NOTIFIED; mark paymentMethod=cod)
- API: Idempotency middleware on payment routes; payment-processed dedup in Redis
- API: Order confirmation SMS (sender + recipient); surprise mode token + SMS + confirm endpoint
- Web: Cart (Zustand persisted), checkout (recipient form, surprise toggle, Baato location picker, payment selector), success/fail screens, order status page (polling, no live GPS yet)

**Exit criterion:** NPR 10 real order through eSewa test → CONFIRMED in DB → SMS received.
Duplicate webhook replay does NOT double-confirm. COD order placeable end-to-end.

---

## PHASE 3 — Partner System (Weeks 7-8)
**Goal:** A partner in Butwal can accept, fulfill, prove, and get credited for an order.

- API: Partner registration + KYC upload (Cloudinary `authenticated` type, signed URLs, citizenship-hash dedup, access audit log)
- API: Partner auth (email + argon2 password), partner order feed (their city), accept/decline, status updates (ITEMS_SOURCED → OUT_FOR_DELIVERY)
- API: Delivery proof photo + recipient OTP confirm → escrow release timer (2h dispute window via BullMQ delayed job)
- Web: `/partner/onboard` (KYC wizard, mobile-first), `/partner/dashboard` (order cards, status buttons, photo upload, earnings list)
- Admin (minimal): KYC review queue (view docs via signed URL, approve/reject with note), order list, manual partner assignment

**Exit criterion:** Full e2e on real phones: order placed → partner accepts → delivers → OTP confirm → payout recorded.

---

## PHASE 4 — Live Tracking + Notifications (Weeks 9-10)
**Goal:** Sender watches the delivery move on a map; everyone gets the right message at the right time.

- API: Socket.IO gateway (order rooms), GPS ping endpoint (partner, 15-30s interval, Redis last-known-location), broadcast to room
- API: BullMQ notification queue — all SMS triggers (CLAUDE.md §8.3), FCM web push, email (Resend) order confirmation
- Web: Order tracking screen — MapLibre + Baato tiles, animated partner pin, status timeline, progress ring, masked call button
- Web: Serwist PWA (manifest, offline shell, push permission flow, install banner)

**Exit criterion:** Two phones: partner phone moves → sender phone's map pin moves within 30s. Push notification received with screen off.

---

## PHASE 5 — Admin + Hardening (Weeks 11-12)
**Goal:** Operable and attack-resistant. Soft launch.

- Full admin: dashboards/KPIs, orders (filters, refunds, reassignment), partners (performance, payouts), products (city availability), promo codes, broadcast notifications, audit log on every action, TOTP 2FA
- Security: helmet CSP, strict CORS, distributed rate limits on all endpoints, Sentry both apps, dependency audit
- Promo code engine; exchange-rate display feed (cron — display only, NPR settlement)
- Legal pages (privacy, terms, partner terms), contact form
- k6 load test: 100 concurrent users on browse + checkout; fix everything found

**Exit criterion:** SOFT LAUNCH — 3 cities, ~10 partners, invite-only week. Refund a real order via admin in < 2 minutes.

---

## PHASE 6 — Launch + Growth (Week 13+)
- Hard launch + influencer/TikTok campaign (PLAN.md §10)
- Watch: delivered-orders/week, partner acceptance rate, refund rate, p95 API latency
- Phase-2 payments: international cards via Khalti international / bank acquirer (only when diaspora demand is proven — see CLAUDE.md §6.2)
- Then: more cities, native app (React Native/Expo), corporate gifting

---

## Deferred on purpose (do NOT build early)
| Item | When |
|------|------|
| Direct Stripe integration | Phase 3 of payments — only with a foreign entity |
| Native mobile apps | After revenue — PWA is enough for launch |
| Viber Business API | After SMS proves insufficient |
| Twilio | Never for MVP (all recipients are in Nepal) |
| Auto partner-assignment algorithm | After ~50 partners; manual/simple round-robin until then |
| Data pipeline (Airbyte/dbt/BigQuery) | After product-market fit |
