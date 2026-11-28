# Build context is the monorepo root (npm workspaces).
# docker build -f apps/web/Dockerfile .

FROM node:20-alpine AS base
WORKDIR /repo
ENV HUSKY=0 NEXT_TELEMETRY_DISABLED=1

# ---- Dependencies ----
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/pay/package.json apps/pay/
RUN npm ci --ignore-scripts

# ---- Build ----
FROM base AS builder
COPY --from=deps /repo/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* are inlined at build time; BACKEND_URL is used by rewrites().
ARG BACKEND_URL=http://localhost:4000
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_WS_URL
ARG NEXT_PUBLIC_PAY_URL
ARG NEXT_PUBLIC_USE_MOCKS=0
ENV BACKEND_URL=$BACKEND_URL \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL \
    NEXT_PUBLIC_PAY_URL=$NEXT_PUBLIC_PAY_URL \
    NEXT_PUBLIC_USE_MOCKS=$NEXT_PUBLIC_USE_MOCKS \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build --workspace=web

# ---- Runtime ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /repo/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs /repo/apps/web/public ./apps/web/public

USER nextjs
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
