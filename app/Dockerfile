# syntax=docker/dockerfile:1

# The DCA web app as a production image: Next.js's standalone server, run as
# an unprivileged user. compose.yaml builds it; to build by hand:
#
#   docker build --build-arg NEXT_PUBLIC_DJANGO_API_BASE_URL=https://api.diasporacarealliance.com/api/v1 -t dca-web .

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The address browsers use to reach the Django API. Next.js writes
# NEXT_PUBLIC_* values into the JavaScript bundle at build time, so this is a
# build argument: changing it means rebuilding the image.
ARG NEXT_PUBLIC_DJANGO_API_BASE_URL
RUN test -n "$NEXT_PUBLIC_DJANGO_API_BASE_URL" \
  || { echo "Missing build argument NEXT_PUBLIC_DJANGO_API_BASE_URL" >&2; exit 1; }
ENV NEXT_PUBLIC_DJANGO_API_BASE_URL=$NEXT_PUBLIC_DJANGO_API_BASE_URL \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:${NODE_VERSION}-alpine AS run
WORKDIR /app
# Keep HOSTNAME 0.0.0.0 (compose.yaml limits who can reach the port). Set to
# 127.0.0.1, Next.js mistakes the language proxy's rewrites for external URLs
# and English pages redirect to themselves forever.
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
# The standalone server doesn't include public/ or the hashed static files;
# copied next to it, server.js serves them itself.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/api/health" || exit 1
CMD ["node", "server.js"]
