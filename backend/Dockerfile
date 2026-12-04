# syntax=docker/dockerfile:1

FROM node:20-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/tsconfig.json ./packages/shared/
COPY backend/package.json backend/tsconfig.json ./backend/
RUN pnpm install --frozen-lockfile --filter @safe-path/shared --filter @safe-path/api
COPY packages/shared/src ./packages/shared/src
COPY backend/src ./backend/src
RUN pnpm --filter @safe-path/shared build && pnpm --filter @safe-path/api build

FROM base AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml ./
COPY --from=build /app/packages/shared/package.json ./packages/shared/
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/backend/package.json ./backend/
COPY --from=build /app/backend/dist ./backend/dist
COPY --from=build /app/backend/src/db/migrations ./backend/dist/db/migrations
RUN pnpm install --prod --frozen-lockfile --filter @safe-path/shared --filter @safe-path/api

USER node
EXPOSE 3001
CMD ["node", "backend/dist/server.js"]
