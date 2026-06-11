# GadgetHub — Full-Stack E-commerce Architecture

A production-grade gadget store: **Next.js** storefront + **NestJS** API + **PostgreSQL**, in a **Turborepo monorepo**, fully **Dockerized**, with **eSewa** checkout.

---

## 1. Tech Stack Summary

| Layer | Technology | Why |
|---|---|---|
| Monorepo | **Turborepo + pnpm workspaces** | Fast cached builds, shared packages between apps |
| Frontend | **Next.js 15 (App Router, TypeScript)** | SSR/ISR for SEO-critical product pages, Server Components |
| UI | **Tailwind CSS v4 + shadcn/ui + lucide-react** | Professional, consistent design system; fully customizable |
| State/Data | **TanStack Query + Zustand** | Server cache (products, orders) + client cart state |
| Forms | **react-hook-form + Zod** | Type-safe validation shared with backend |
| Backend | **NestJS 11 (TypeScript)** | Modular architecture, DI, guards, interceptors |
| ORM | **Prisma 6** | Type-safe queries, migrations, seeding |
| Database | **PostgreSQL 17** | Relational integrity for orders/payments, full-text search |
| Auth | **JWT (access + refresh) via Passport** | Stateless, httpOnly cookies |
| Payments | **eSewa ePay v2** | HMAC-SHA256 signed form redirect + status-check verification |
| Validation | **Zod (shared package)** | One schema source for FE + BE |
| Containerization | **Docker + docker-compose** | Identical dev/prod environments |
| Reverse proxy (prod) | **Nginx** | TLS termination, routing `/` → web, `/api` → api |

---

## 2. Monorepo Layout

```
gadgethub/
├── apps/
│   ├── web/                      # Next.js storefront
│   │   ├── src/
│   │   │   ├── app/              # App Router pages (see §7)
│   │   │   ├── components/       # ui/ (shadcn), product/, cart/, checkout/, layout/
│   │   │   ├── lib/              # api-client.ts, utils.ts
│   │   │   ├── hooks/            # useProducts, useCart, useAuth
│   │   │   └── stores/           # cart-store.ts (Zustand, persisted)
│   │   ├── Dockerfile
│   │   └── next.config.ts        # output: 'standalone'
│   └── api/                      # NestJS backend
│       ├── src/
│       │   ├── modules/
│       │   │   ├── auth/         # register, login, refresh, JWT guards
│       │   │   ├── users/
│       │   │   ├── products/     # CRUD + search/filter
│       │   │   ├── categories/
│       │   │   ├── cart/         # server-side cart (logged-in users)
│       │   │   ├── orders/
│       │   │   └── payments/     # eSewa integration
│       │   ├── prisma/           # PrismaService (global module)
│       │   ├── common/           # guards, interceptors, filters, decorators
│       │   └── main.ts           # global ValidationPipe, CORS, cookie-parser
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts           # gadget catalog seed data
│       └── Dockerfile
├── packages/
│   ├── shared/                   # Zod schemas, TS types, constants (order status, etc.)
│   ├── eslint-config/
│   └── typescript-config/
├── docker-compose.yml            # dev: postgres + api + web (hot reload)
├── docker-compose.prod.yml       # prod: + nginx
├── turbo.json
├── pnpm-workspace.yaml
└── .env.example
```

---

## 3. Database Schema (Prisma)

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String
  role         Role     @default(CUSTOMER)   // CUSTOMER | ADMIN
  refreshToken String?
  orders       Order[]
  cart         Cart?
  createdAt    DateTime @default(now())
}

model Category {
  id       String    @id @default(cuid())
  name     String    @unique               // Smartphones, Laptops, Audio,
  slug     String    @unique               // Wearables, Gaming, Accessories
  products Product[]
}

model Brand {
  id       String    @id @default(cuid())
  name     String    @unique               // Apple, Samsung, Sony, ...
  slug     String    @unique
  products Product[]
}

model Product {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String
  price       Decimal  @db.Decimal(10, 2)  // NPR
  compareAt   Decimal? @db.Decimal(10, 2)  // strikethrough price
  stock       Int      @default(0)
  images      String[]                      // URLs
  specs       Json                          // { "RAM": "16GB", ... }
  featured    Boolean  @default(false)
  rating      Float    @default(0)
  categoryId  String
  brandId     String
  category    Category @relation(fields: [categoryId], references: [id])
  brand       Brand    @relation(fields: [brandId], references: [id])
  orderItems  OrderItem[]
  createdAt   DateTime @default(now())

  @@index([categoryId, brandId, price])
}

model Cart {
  id     String     @id @default(cuid())
  userId String     @unique
  user   User       @relation(fields: [userId], references: [id])
  items  CartItem[]
}

model CartItem {
  id        String  @id @default(cuid())
  cartId    String
  productId String
  quantity  Int
  cart      Cart    @relation(fields: [cartId], references: [id], onDelete: Cascade)
  @@unique([cartId, productId])
}

model Order {
  id              String      @id @default(cuid())
  orderNumber     String      @unique          // GH-2026-000123
  userId          String
  user            User        @relation(fields: [userId], references: [id])
  items           OrderItem[]
  subtotal        Decimal     @db.Decimal(10, 2)
  deliveryCharge  Decimal     @db.Decimal(10, 2)
  total           Decimal     @db.Decimal(10, 2)
  status          OrderStatus @default(PENDING) // PENDING | PAID | SHIPPED | DELIVERED | CANCELLED
  shippingName    String
  shippingPhone   String
  shippingAddress String
  shippingCity    String
  payment         Payment?
  createdAt       DateTime    @default(now())
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  productId String
  name      String                            // snapshot at purchase time
  price     Decimal @db.Decimal(10, 2)        // snapshot
  quantity  Int
  order     Order   @relation(fields: [orderId], references: [id])
  product   Product @relation(fields: [productId], references: [id])
}

model Payment {
  id              String        @id @default(cuid())
  orderId         String        @unique
  order           Order         @relation(fields: [orderId], references: [id])
  provider        String        @default("ESEWA")
  transactionUuid String        @unique        // sent to eSewa
  transactionCode String?                      // eSewa ref (e.g. 0004T5I)
  amount          Decimal       @db.Decimal(10, 2)
  status          PaymentStatus @default(INITIATED) // INITIATED | COMPLETE | FAILED | REFUNDED
  rawResponse     Json?
  createdAt       DateTime      @default(now())
}
```

---

## 4. API Design (NestJS)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Returns access JWT + httpOnly refresh cookie |
| POST | `/api/auth/refresh` | cookie | Rotate tokens |
| GET | `/api/products` | — | List w/ filters (see below) |
| GET | `/api/products/:slug` | — | Product detail |
| GET | `/api/categories` / `/api/brands` | — | Filter facets w/ counts |
| GET | `/api/brands/:slug` | — | Brand store: profile, stats, categories, featured products |
| GET/POST/PATCH/DELETE | `/api/cart`, `/api/cart/items` | JWT | Server cart sync |
| POST | `/api/orders` | JWT | Create order from cart → returns eSewa payment payload |
| GET | `/api/orders` / `/api/orders/:id` | JWT | Order history / detail |
| POST | `/api/payments/esewa/initiate` | JWT | Signed form params for redirect |
| GET | `/api/payments/esewa/callback` | — | success/failure redirect target; verifies + updates order |

### Filter & Search — `GET /api/products`

Query params: `q` (search), `category`, `brand` (comma-separated), `minPrice`, `maxPrice`, `inStock`, `deals` (discounted only), `spec` (attribute filters, comma-separated `Key:Value` pairs, e.g. `spec=Type:Gaming,RAM:16GB` — OR within a key, AND across keys), `sort` (`price_asc|price_desc|newest|rating`), `page`, `limit`.

Spec filters query the `specs` JSONB column via Prisma JSON path equality; facet counts for whitelisted laptop keys (`Type, Processor, RAM, Storage, Display, Graphics`) are aggregated in the service (fine below ~10k products; move to attribute tables or Meilisearch beyond that).

- **Search:** Postgres full-text (`to_tsvector('english', name || ' ' || description)` with GIN index) via `$queryRaw`, falling back to Prisma `contains` for short queries. Frontend debounces 300ms.
- **Filters:** composable Prisma `where` built from params; response includes `{ data, meta: { total, page, pages }, facets }` so the sidebar shows counts.
- URL is the source of truth (`/products?category=laptops&brand=apple&maxPrice=200000`) — shareable and SSR-friendly via `searchParams`.

---

## 5. eSewa Checkout Flow (ePay v2)

```
Customer            Next.js (web)              NestJS (api)                 eSewa
   │  Checkout form      │                          │                          │
   ├────────────────────►│  POST /orders            │                          │
   │                     ├─────────────────────────►│ create Order+Payment     │
   │                     │                          │ (status: PENDING /       │
   │                     │  signed form params      │  INITIATED)              │
   │                     │◄─────────────────────────┤ HMAC-SHA256 signature    │
   │  auto-submit <form> POST ──────────────────────────────────────────────►  │
   │                     │                          │     login + token        │
   │  redirect to success_url?data=<base64> ◄──────────────────────────────────┤
   │                     │  GET /payments/esewa/callback?data=...              │
   │                     ├─────────────────────────►│ 1. decode + verify sig   │
   │                     │                          │ 2. status-check API call │
   │                     │                          │ 3. Order → PAID,         │
   │                     │                          │    decrement stock (tx)  │
   │  /checkout/success  │◄── redirect ─────────────┤                          │
```

**Endpoints** (from official docs):

| | UAT (test) | Production |
|---|---|---|
| Payment form | `https://rc-epay.esewa.com.np/api/epay/main/v2/form` | `https://epay.esewa.com.np/api/epay/main/v2/form` |
| Status check | `https://uat.esewa.com.np/api/epay/transaction/status/` | `https://epay.esewa.com.np/api/epay/transaction/status/` |
| Test merchant | `product_code=EPAYTEST`, secret `8gBm/:&EnhH.1/q(` | issued by eSewa |
| Test login | eSewa ID `9806800001-5`, password `Nepal@123`, token `123456` | — |

**Signature** (NestJS `payments` module):

```ts
import { createHmac } from 'crypto';

function esewaSignature(totalAmount: string, transactionUuid: string, productCode: string) {
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
  return createHmac('sha256', process.env.ESEWA_SECRET_KEY!)
    .update(message)
    .digest('base64');
}
```

Form fields posted: `amount, tax_amount, product_service_charge, product_delivery_charge, total_amount, transaction_uuid, product_code, success_url, failure_url, signed_field_names ("total_amount,transaction_uuid,product_code"), signature`. All must be non-empty (use `"0"` for unused charges); `transaction_uuid` is alphanumeric + hyphen only.

**Security rules (non-negotiable):**

1. Never trust the redirect alone — verify the base64 response signature **and** call the status-check API server-side; only `status: COMPLETE` with matching `total_amount` marks the order PAID.
2. Recompute totals from DB prices at order creation — never from client payload.
3. Stock decrement + order update in one Prisma `$transaction`.
4. Idempotent callback (a re-visited success URL must not double-process).
5. Background job (NestJS `@nestjs/schedule`) re-checks `INITIATED` payments older than 15 min via status API.

---

## 6. Storefront Pages (Next.js App Router)

| Route | Rendering | Notes |
|---|---|---|
| `/` | ISR (60s) | Hero, featured gadgets, category tiles, deals strip |
| `/products` | SSR | Grid + filter sidebar + search; URL-driven state |
| `/products/[slug]` | ISR | Gallery, specs table, add-to-cart, related products |
| `/cart` | client | Zustand cart (persisted), merged to server cart on login |
| `/checkout` | client, guarded | Shipping form → order create → eSewa redirect |
| `/checkout/success` / `/checkout/failure` | SSR | Verified result, order summary |
| `/account/orders`, `/account/orders/[id]` | SSR, guarded | History with payment status |
| `/login`, `/register` | client | |

### UI / Design System

- **shadcn/ui** components (Button, Card, Sheet, Dialog, Badge, Skeleton, Select, Slider) themed via CSS variables.
- **Look:** clean tech aesthetic — near-black `#0A0A0B` text, white surfaces, one electric accent (e.g. `#2563EB`), `Inter` (UI) + `Space Grotesk` (headings), generous whitespace, 12-col grid, `rounded-xl` cards with subtle borders instead of heavy shadows.
- **Product cards:** image on neutral `#F5F5F7` tile, brand chip, price + strikethrough compareAt, hover lift + quick "Add to cart".
- **Cart:** slide-over `Sheet` (no page jump); checkout is a single-page two-column layout (form left, sticky order summary right) with the eSewa green button using the official logo.
- Skeleton loaders everywhere, empty states with illustrations, mobile-first (filters collapse into a bottom Sheet), dark mode via `next-themes`.

---

## 7. Docker

**`docker-compose.yml` (dev — hot reload):**

```yaml
services:
  postgres:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: gadgethub
      POSTGRES_PASSWORD: gadgethub
      POSTGRES_DB: gadgethub
    ports: ["5432:5432"]
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U gadgethub"]
      interval: 5s

  api:
    build: { context: ., dockerfile: apps/api/Dockerfile, target: dev }
    command: pnpm --filter api start:dev
    environment:
      DATABASE_URL: postgresql://gadgethub:gadgethub@postgres:5432/gadgethub
    env_file: .env
    ports: ["4000:4000"]
    volumes: [".:/app", "/app/node_modules"]
    depends_on:
      postgres: { condition: service_healthy }

  web:
    build: { context: ., dockerfile: apps/web/Dockerfile, target: dev }
    command: pnpm --filter web dev
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:4000/api
    ports: ["3000:3000"]
    volumes: [".:/app", "/app/node_modules"]
    depends_on: [api]

volumes:
  pgdata:
```

**Production:** multi-stage Dockerfiles —
- `api`: `node:22-alpine` → pnpm install → `prisma generate` → `nest build` → slim runtime stage running `node dist/main` (+ `prisma migrate deploy` entrypoint).
- `web`: build with `output: 'standalone'` → runtime stage copies `.next/standalone` only (~150MB image).
- `docker-compose.prod.yml` adds **nginx** (ports 80/443) proxying `/api/*` → `api:4000` and everything else → `web:3000`; Postgres not exposed publicly.

---

## 8. Environment Variables (`.env.example`)

```bash
DATABASE_URL=postgresql://gadgethub:gadgethub@localhost:5432/gadgethub
JWT_ACCESS_SECRET=change-me
JWT_REFRESH_SECRET=change-me-too
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=7d
# eSewa (UAT values; replace in production)
ESEWA_PRODUCT_CODE=EPAYTEST
ESEWA_SECRET_KEY="8gBm/:&EnhH.1/q("
ESEWA_FORM_URL=https://rc-epay.esewa.com.np/api/epay/main/v2/form
ESEWA_STATUS_URL=https://uat.esewa.com.np/api/epay/transaction/status/
APP_URL=http://localhost:3000
API_URL=http://localhost:4000
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

---

## 9. Dev Workflow

```bash
pnpm install
docker compose up -d postgres
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed      # ~40 gadgets across 6 categories, 10 brands
pnpm dev                              # turbo: web :3000 + api :4000
# or everything in Docker:
docker compose up --build
```

`turbo.json` pipelines: `dev`, `build` (web depends on shared), `lint`, `test`. Seed script creates categories (Smartphones, Laptops, Audio, Wearables, Gaming, Accessories), brands, products with real-looking specs/images, plus a demo user.

---

## 10. Build Phases

1. **Scaffold** — Turborepo, pnpm workspaces, shared configs, Docker dev stack.
2. **Backend core** — Prisma schema + migrations + seed, auth, products with filter/search, categories/brands.
3. **Storefront** — layout/design system, home, product listing + filters, product detail, cart.
4. **Checkout** — orders module, eSewa initiate/callback/status-check, success/failure pages, order history.
5. **Polish** — skeletons, empty states, dark mode, mobile filters, stock-recheck job, README.

Future (not in v1): admin panel, reviews, wishlists, Khalti as second gateway, Meilisearch if catalog grows past ~10k products.

## 11. v2 — Laptop-Focus Pivot (Micro Center model)

The company is laptop-first, reselling multi-brand laptops. v2 changes:

- **Spec-driven catalog**: laptop products carry structured spec keys — `Type` (Gaming, Ultrabook, 2-in-1, Workstation, Everyday), `Processor`, `RAM`, `Storage`, `Display`, `Graphics`, `OS` — and the listing supports spec faceted filtering (see §4). Laptop subcategories are expressed as `specs.Type`, not extra Category rows.
- **Brand stores**: `Brand` gains `tagline` + `description`; `/brands` index and dedicated `/brands/[slug]` pages (ISR) show a brand hero, stats (product count, price range), per-category counts, a featured rail and product grid — Micro Center-style brand landing pages.
- **Navigation**: slim category nav under the header — All Laptops · Gaming · Ultrabooks · 2-in-1 · Brands · Deals (`deals=true` filters discounted items).
- **Seed**: laptop-heavy catalog across Apple, Dell, Lenovo, HP, Asus, Acer, MSI, Samsung with consistent spec keys; seeds are upserts that refresh fields on re-run.
