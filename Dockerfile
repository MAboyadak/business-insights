# syntax=docker/dockerfile:1

###############################################
# 1️⃣ Build Stage — Install deps & compile app
###############################################
FROM node:22-slim AS builder

# Install required OS packages for native modules (if needed)
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

# Install dependencies first for better caching
COPY package*.json ./
RUN npm install --no-audit --no-fund

# Copy source code and build
COPY . .
RUN npm run build

###############################################
# 2️⃣ Production Stage — Minimal runtime image
###############################################
FROM node:22-slim AS runner

ENV NODE_ENV=production
WORKDIR /usr/src/app

# Install openssl and curl for health checks
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl curl \
  && rm -rf /var/lib/apt/lists/*

# Copy runtime essentials
COPY --chown=node:node --from=builder /usr/src/app/package*.json ./
COPY --chown=node:node --from=builder /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=builder /usr/src/app/dist ./dist

# ✅ Copy tsconfig.json so tsconfig-paths can read path aliases
COPY --chown=node:node --from=builder /usr/src/app/tsconfig.json ./tsconfig.json

USER node

# Expose application port (override with env)
EXPOSE 3000

# Start the application with path alias support
CMD ["node", "-r", "tsconfig-paths/register", "dist/main.js"]