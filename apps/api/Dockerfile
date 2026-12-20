
FROM node:22-slim AS build

RUN apt-get update && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app


COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci -w apps/api

COPY apps/api apps/api

ENV DATABASE_URL=mysql://build:build@localhost:3306/build
RUN npm run prisma:generate -w apps/api && npm run build -w apps/api


FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production
ENV PATH=/app/apps/api/node_modules/.bin:/app/node_modules/.bin:$PATH

COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api ./apps/api

WORKDIR /app/apps/api
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# migration jalan dulu tiap start, baru server
CMD ["sh", "-c", "prisma migrate deploy --config prisma7.config.ts && node dist/main"]