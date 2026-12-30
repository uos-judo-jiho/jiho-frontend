# Build stage - install monorepo dependencies with pnpm
FROM node:22-alpine AS deps
WORKDIR /repo
RUN corepack enable
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY apps/web/package.json apps/web/package.json
COPY packages/api/package.json packages/api/package.json
COPY packages/jds/package.json packages/jds/package.json
RUN pnpm install --frozen-lockfile

# Build stage - 애플리케이션 빌드
FROM node:22-alpine AS builder
WORKDIR /repo
RUN corepack enable

# Build arguments for environment variables
ARG BACKEND_URL
ARG VITE_VOYAGE_BASE_URL
ARG VITE_VOYAGE_API_KEY
ARG VITE_VOYAGE_APP

# Set environment variables for build
ENV NODE_ENV=production
ENV BACKEND_URL=$BACKEND_URL
ENV VITE_VOYAGE_BASE_URL=$VITE_VOYAGE_BASE_URL
ENV VITE_VOYAGE_API_KEY=$VITE_VOYAGE_API_KEY
ENV VITE_VOYAGE_APP=$VITE_VOYAGE_APP

COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/apps/web/node_modules ./apps/web/node_modules
COPY --from=deps /repo/packages/api/node_modules ./packages/api/node_modules
COPY --from=deps /repo/packages/jds/node_modules ./packages/jds/node_modules
COPY . .

# Build the application with environment variables
RUN pnpm -C packages/api gen
RUN pnpm -C apps/web build

# Production stage - Nitro 산출물(.output)은 의존성까지 포함한 자체 완결
# 서버이므로 런타임 이미지에 pnpm 설치가 필요 없다
FROM node:22-alpine AS runner
WORKDIR /repo

# Runtime environment variables (server-side only)
ARG INTERNAL_API_TOKEN
ARG PORT=3000

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy the self-contained Nitro server build
COPY --from=builder /repo/apps/web/.output ./apps/web/.output
# 배포와 CI 가 이 이미지를 확인할 때 쓴다
COPY apps/web/script/smoke.mjs ./apps/web/script/smoke.mjs

# Change ownership to non-root user
RUN chown -R nodejs:nodejs /repo
USER nodejs

# Set runtime environment variables
ENV NODE_ENV=production
ENV PORT=$PORT
ENV INTERNAL_API_TOKEN=$INTERNAL_API_TOKEN

# /healthz 가 알려 주는 커밋. 커밋마다 바뀌므로 캐시를 깨지 않게 끝에 둔다
ARG GIT_SHA
ENV GIT_SHA=$GIT_SHA

# Expose port
EXPOSE 3000

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "apps/web/.output/server/index.mjs"]