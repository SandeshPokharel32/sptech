# Free Deployment Guide

Zero-cost production setup: **Vercel** (storefront) + **Render** (API) + **Neon** (Postgres).
Prerequisite: push this repo to GitHub.

```
Browser ──► Vercel (Next.js web)          https://gadgethub.vercel.app
                │  fetches
                ▼
            Render (NestJS API, Docker)   https://gadgethub-api.onrender.com
                │
                ▼
            Neon (Postgres, free forever)
```

---

## 1. Database — Neon

1. Create a free project at [neon.tech](https://neon.tech) (region: Singapore is closest to Nepal).
2. Copy the **direct** connection string (not the pooled one — Prisma migrations need a direct connection). It looks like
   `postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
3. Apply migrations and seed **from your laptop**:

```bash
cd apps/api
DATABASE_URL="<neon-direct-url>" pnpm exec prisma migrate deploy
DATABASE_URL="<neon-direct-url>" pnpm exec prisma db seed
```

> Don't use Render's free Postgres — it expires after 30 days. Neon's free tier is persistent.

## 2. API — Render

1. [render.com](https://render.com) → **New → Blueprint** → select this repo. Render reads `render.yaml` and creates the `gadgethub-api` service (free plan, Docker, health-checked on `/api/health`).
2. Fill the env vars it prompts for:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon direct URL from step 1 |
| `APP_URL` | Your Vercel URL (placeholder for now, fix in step 4) |
| `API_URL` | This service's URL, e.g. `https://gadgethub-api.onrender.com` |
| `ESEWA_SECRET_KEY` | `8gBm/:&EnhH.1/q(` (UAT) |

JWT secrets are auto-generated; eSewa UAT endpoints are pre-filled.

3. Deploy. The container runs `prisma migrate deploy` before starting, so future schema changes apply automatically.
4. Verify: `curl https://gadgethub-api.onrender.com/api/health`.

**Keep it awake**: free services sleep after 15 idle minutes (≈1 min cold start, and the payment-reconciliation cron stops while asleep). Create a free monitor at [cron-job.org](https://cron-job.org) or UptimeRobot hitting `/api/health` every 10 minutes.

## 3. Storefront — Vercel

1. [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
2. Settings:
   - **Root Directory**: `apps/web`
   - **Build Command** (override): `pnpm -w turbo run build --filter=web`
     (builds `@gadgethub/shared` first via the turbo pipeline)
   - Framework preset: Next.js (auto-detected)
3. Environment variables:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://gadgethub-api.onrender.com/api` |
| `API_URL` | `https://gadgethub-api.onrender.com` |

4. Deploy → note your URL (e.g. `https://gadgethub.vercel.app`).

## 4. Connect the two

Back on Render, set `APP_URL` to the real Vercel URL and redeploy. This drives CORS and the
`SameSite=None; Secure` refresh cookie, so login works cross-domain.

## 5. Smoke test

1. Open the Vercel URL — home page renders with seeded laptops.
2. Register, add to cart, checkout.
3. Pay on eSewa UAT: ID `9806800001`, password `Nepal@123`, token `123456`.
4. You should land on `/checkout/success` with the order marked **PAID** under My Orders.

## Going live (when ready)

- eSewa: swap `ESEWA_PRODUCT_CODE`, `ESEWA_SECRET_KEY` for production merchant credentials and point `ESEWA_FORM_URL`/`ESEWA_STATUS_URL` at `epay.esewa.com.np` (values in `.env.production.example`).
- Vercel Hobby is non-commercial; upgrade to Pro when real sales start, or move the storefront to the API's host.
- Alternative all-in-one: an Oracle Cloud Always Free ARM VM runs `docker-compose.prod.yml` unchanged (see README → Production deploy), with no sleep and no licensing caveats.
