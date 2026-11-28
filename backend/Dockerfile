FROM node:20.18.1-alpine3.20 AS build

WORKDIR /app

RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src

RUN npm run prisma:generate && npm run build

FROM build AS dev

EXPOSE 3001

CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && npm run dev"]

FROM build AS production-deps

RUN npm prune --omit=dev

FROM node:20.18.1-alpine3.20 AS runtime

WORKDIR /app

RUN apk add --no-cache openssl \
  && addgroup -S nodejs \
  && adduser -S appuser -G nodejs

COPY --from=production-deps /app/dist ./dist
COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=production-deps /app/prisma ./prisma
COPY --from=production-deps /app/package.json ./package.json

USER appuser

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD node -e "fetch('http://localhost:3001/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist/server.js"]
