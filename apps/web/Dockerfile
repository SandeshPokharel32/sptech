# ---------- base ----------
FROM node:22-alpine AS base
RUN corepack enable pnpm
WORKDIR /app

# ---------- dev: deps baked into image, source mounted by docker-compose ----------
FROM base AS dev
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY packages/eslint-config/package.json packages/eslint-config/
COPY packages/typescript-config/package.json packages/typescript-config/
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
RUN pnpm --filter @gadgethub/shared build
EXPOSE 3000
CMD ["pnpm", "--filter", "web", "dev"]

# ---------- build ----------
FROM base AS build
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts
RUN pnpm --filter @gadgethub/shared build && pnpm --filter web build

# ---------- prod: minimal standalone runtime ----------
FROM node:22-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
