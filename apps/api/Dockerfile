# ---------- base ----------
FROM node:22-alpine AS base
RUN corepack enable pnpm
WORKDIR /app

# ---------- dev: deps baked into image, source mounted by docker-compose ----------
FROM base AS dev
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
COPY packages/eslint-config/package.json packages/eslint-config/
COPY packages/typescript-config/package.json packages/typescript-config/
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
RUN pnpm --filter api exec prisma generate \
  && pnpm --filter @gadgethub/shared build
EXPOSE 4000
CMD ["pnpm", "--filter", "api", "start:dev"]

# ---------- build ----------
FROM base AS build
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts
RUN pnpm --filter api exec prisma generate \
  && pnpm --filter @gadgethub/shared build \
  && pnpm --filter api build

# ---------- prod ----------
FROM base AS prod
ENV NODE_ENV=production
COPY --from=build /app /app
EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]
