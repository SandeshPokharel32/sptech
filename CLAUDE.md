# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Status

**GadgetHub** — a laptop-first e-commerce store (multi-brand laptop reseller; v2 pivot per ARCHITECTURE.md §11: spec-driven faceted filtering via `spec=Key:Value` params on `specs` JSONB, laptop subcategories in `specs.Type`, brand store pages at `/brands/[slug]` backed by `GET /api/brands/:slug`, `deals=true` filter, Micro Center-style category nav). All 5 phases are complete — the app is feature-complete per ARCHITECTURE.md. Backend: full Prisma schema with committed migrations (incl. FTS GIN index) and seed, JWT auth (access token + rotating hashed refresh cookie, SameSite=None in prod), products with filter/search/facets, categories/brands, server cart with guest-cart merge, orders (totals recomputed from DB prices, cart consumed on order create), eSewa ePay v2 (initiate with rotated transaction_uuid, signature-verified + status-check-confirmed idempotent callback, stock decrement in one $transaction, 10-min reconciliation cron for stale INITIATED payments). Storefront: home (ISR), products listing (SSR, URL-driven filters with facet sidebar + mobile bottom sheet), product detail (ISR), cart slide-over Sheet + cart page, login/register (`?next=` redirect) with guest-cart merge, checkout with auto-submitted eSewa form, success/failure pages with retry, account order history, dark mode (next-themes class strategy; dark tokens in globals.css), hand-rolled shadcn-style UI kit in `apps/web/src/components/ui`. Production deploy via `docker-compose.prod.yml` + `.env.production.example` (see README). **ARCHITECTURE.md is the single source of truth** for the design.

Note: API services use local structural types instead of `Prisma.*` namespace types so the code typechecks before `prisma generate` runs — keep that pattern. Read it before making any structural decision. Build order follows ARCHITECTURE.md §10 (scaffold → backend core → storefront → checkout → polish).

## Stack

Turborepo + pnpm monorepo. `apps/web` = Next.js 15 (App Router, TS, Tailwind v4 + shadcn/ui, TanStack Query + Zustand). `apps/api` = NestJS 11 + Prisma 6 + PostgreSQL 17, JWT auth (access + httpOnly refresh cookie). `packages/shared` = Zod schemas/types shared by both apps. Payments: eSewa ePay v2 only.

## Commands

```bash
pnpm install
docker compose up -d postgres            # DB only; full stack: docker compose up --build
pnpm dev                                 # turbo: web :3000 + api :4000
pnpm --filter api prisma migrate dev     # after any schema.prisma change
pnpm --filter api prisma db seed
pnpm build | pnpm lint | pnpm test       # turbo pipelines
pnpm --filter api test -- --testPathPattern=payments   # single test file
```

API env lives in `.env` (see `.env.example`); web public vars use `NEXT_PUBLIC_*`.

## Architecture Rules

- **Shared validation**: every API input has a Zod schema in `packages/shared`, reused by react-hook-form on the web. Don't duplicate schemas per app.
- **Product listing**: `GET /api/products` is URL-param-driven (`q`, `category`, `brand`, `minPrice`, `maxPrice`, `sort`, `page`). The storefront treats the URL as the source of truth for filter state — no client-only filter state. Search uses Postgres full-text via `$queryRaw` (GIN index), Prisma `contains` fallback for short queries.
- **Cart**: guest cart in Zustand (persisted); merged into server cart on login. Order totals are always recomputed server-side from DB prices — never trust client amounts.
- **Rendering**: product pages are ISR, listing is SSR, cart/checkout are client. Keep SEO-critical pages server-rendered.

## eSewa Payment (critical)

Flow and endpoints are specified in ARCHITECTURE.md §5. Invariants that must never be relaxed:

1. The success-URL redirect alone never marks an order PAID — verify the base64 response signature **and** confirm via the server-side status-check API (`status: COMPLETE` + matching `total_amount`).
2. Signature = HMAC-SHA256 (base64) over exactly `total_amount=X,transaction_uuid=Y,product_code=Z` in that order.
3. Callback handling is idempotent; stock decrement + order status update happen in one Prisma `$transaction`.
4. `transaction_uuid` is alphanumeric/hyphen only; all form fields non-empty (`"0"` for unused charges).
5. UAT credentials (`EPAYTEST`, secret `8gBm/:&EnhH.1/q(`) stay in `.env`, never hardcoded.

## UI Conventions

shadcn/ui components themed via CSS variables. Design language per ARCHITECTURE.md §6: near-black text, white surfaces, single blue accent `#2563EB`, Inter + Space Grotesk, `rounded-xl` cards with borders not heavy shadows, product images on `#F5F5F7` tiles, cart as slide-over Sheet, skeleton loaders for all async UI, mobile-first (filters collapse to bottom Sheet), dark mode via next-themes. Currency is NPR.
