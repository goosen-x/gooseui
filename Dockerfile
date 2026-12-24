FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:20-alpine AS builder
RUN apk add --no-cache libc6-compat
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9 --activate
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ARG DEPLOY_ENV=production
ARG SITE_URL=https://gooseui.pro
ENV NEXT_PUBLIC_DEPLOY_ENV=$DEPLOY_ENV
ENV NEXT_PUBLIC_BASE_URL=$SITE_URL
ENV NEXT_PUBLIC_APP_URL=$SITE_URL
# Preview-only files: example sites, block photos and screenshots of our sites for /docs/blocks/all-headers
RUN if [ "$DEPLOY_ENV" = preview ]; then test -f public/examples/shop.html; else rm -rf public/examples public/blocks/header-sources public/blocks/presets public/demo/hero-classic public/demo/hero-split public/fonts/golos-*; fi
RUN pnpm build
# Files copied from a working folder can arrive as 600, the server then answers 500
RUN chmod -R a+rX public .next/static

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3006 HOSTNAME=0.0.0.0
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3006
CMD ["node", "server.js"]
