# syntax=docker/dockerfile:1

FROM node:25-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
# Placeholders de build uniquement : next build importe le code serveur
# (validation env au chargement des modules) mais les vraies valeurs sont
# fournies au runtime par la plateforme. Aucune connexion n'est faite.
ENV SESSION_SECRET=build-time-placeholder-not-a-real-secret \
    DATABASE_URL=postgresql://build:build@localhost:5432/build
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
