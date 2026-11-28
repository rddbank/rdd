# Build context is the monorepo root (npm workspaces).
# docker build -f apps/pay/Dockerfile .

FROM node:20-alpine AS base
WORKDIR /repo
ENV HUSKY=0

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
RUN npm run build --workspace=pay

# ---- Runtime ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /repo/apps/pay/dist ./dist
COPY --from=builder --chown=nextjs:nodejs /repo/apps/pay/server.mjs ./server.mjs

USER nextjs
EXPOSE 3000
CMD ["node", "server.mjs"]
