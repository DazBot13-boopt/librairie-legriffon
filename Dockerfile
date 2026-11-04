# syntax=docker/dockerfile:1

FROM node:26-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

FROM base AS runtime
ENV NODE_ENV=production
RUN addgroup -S griffon && adduser -S griffon -G griffon
COPY --from=build --chown=griffon:griffon /app/.next/standalone ./
COPY --from=build --chown=griffon:griffon /app/.next/static ./.next/static
COPY --from=build --chown=griffon:griffon /app/public ./public
USER griffon
EXPOSE 3000
ENV PORT=3000 HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
