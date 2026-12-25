# The site is built outside, see .github/workflows/deploy.yml. The image only takes the result.
FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3006 HOSTNAME=0.0.0.0
RUN groupadd --system --gid 1001 nodejs && useradd --system --uid 1001 --gid nodejs nextjs
# Changes less often than the build: an unchanged layer is neither pushed nor downloaded again
COPY --chown=nextjs:nodejs public ./public
COPY --chown=nextjs:nodejs .next/standalone ./
COPY --chown=nextjs:nodejs .next/static ./.next/static
# Answers of the Baseline and GitHub APIs from the build: the first visitors do not wait for them
COPY --chown=nextjs:nodejs .next/cache/fetch-cache ./.next/cache/fetch-cache
USER nextjs
EXPOSE 3006
CMD ["node", "server.js"]
