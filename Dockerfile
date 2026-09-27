# --- Stage 1: Development & Build Stage ---
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests and Prisma schema
COPY package*.json ./
COPY prisma ./prisma/

# Install ALL dependencies (including devDependencies like @nestjs/cli and prisma)
RUN npm ci

# Generate Prisma Client specifically for the Alpine Linux container architecture
RUN npx prisma generate

# Copy application source code
COPY . .

# Build NestJS production output into /dist
RUN npm run build

# --- Stage 2: Production Execution Stage ---
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy built files and node_modules from builder stage
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

CMD ["node", "dist/main.js"]
