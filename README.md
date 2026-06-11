# GadgetHub

E-commerce gadget store. Next.js 15 storefront + NestJS 11 API + PostgreSQL 17, eSewa payments. See **ARCHITECTURE.md** for the full design.

## Quickstart

```bash
cp .env.example .env
pnpm install
docker compose up -d postgres
pnpm dev          # web http://localhost:3000 + api http://localhost:4000/api/health
```

Everything in Docker instead:

```bash
docker compose up --build
```

## Free hosting

See **DEPLOYMENT.md** for the zero-cost path: Vercel (web) + Render (API, via `render.yaml`) + Neon (Postgres).

## Production deploy with Docker

Use this path for a VPS or any Docker host. It builds production images for the
Next.js storefront and NestJS API, runs PostgreSQL 17, and applies Prisma
migrations before the API starts.

```bash
cp .env.production.example .env.production
# Edit .env.production with real domains, JWT secrets, database password, and eSewa credentials.
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

Required production values:

| Variable                                            | Purpose                                                                     |
| --------------------------------------------------- | --------------------------------------------------------------------------- |
| `APP_URL`                                           | Browser URL for the storefront, used by API CORS and auth cookies           |
| `NEXT_PUBLIC_API_URL`                               | Browser URL for the API with `/api`, baked into the web image at build time |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`           | Long random auth secrets                                                    |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | PostgreSQL credentials for the bundled database                             |
| `ESEWA_*`                                           | Production eSewa merchant credentials and endpoints                         |

After deploy:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml ps
curl -f https://your-api.example.com/api/health
```

If you put a reverse proxy in front of this stack, route the storefront domain to
`WEB_PORT` and the API domain to `API_PORT`. Rebuild the web image whenever
`NEXT_PUBLIC_API_URL` changes.

## Workspace

| Path              | What                                        |
| ----------------- | ------------------------------------------- |
| `apps/web`        | Next.js storefront (Tailwind v4, shadcn/ui) |
| `apps/api`        | NestJS API (Prisma + Postgres, JWT, eSewa)  |
| `packages/shared` | Zod schemas + types shared by both          |

Common commands: `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm --filter api exec prisma migrate dev`.

To test a real payment flow locally, run the stack, check out, and log into eSewa's UAT with ID 9806800001, password Nepal@123, token 123456. The store is ready to use end to end.
