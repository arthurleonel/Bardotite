# Use Node.js as base image
FROM node:20-slim AS builder

# Set working directory
WORKDIR /app

# Install openssl for prisma
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build frontend and backend
RUN npm run build

# Final image
FROM node:20-slim AS runner

WORKDIR /app

RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/server.ts ./server.ts

# We need tsx or similar to run server.ts if not compiled
# For production, it's better to compile server.ts to JS.
# But for now, using tsx in the image is simpler as per AI studio constraints.

EXPOSE 3001

CMD npx prisma db push --accept-data-loss && npx tsx server.ts
