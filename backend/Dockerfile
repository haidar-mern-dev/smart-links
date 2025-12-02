# Backend Dockerfile
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install dependencies
# Copy package files first for better cache layering
COPY package*.json ./
# Use `npm install --omit=dev` instead of `npm ci` because the lockfile in the repo
# may be out-of-sync after editing dependencies locally. `npm install --omit=dev`
# installs production deps only without requiring a matching lockfile.
RUN npm install --omit=dev --no-audit --no-fund

# Copy source
COPY . .

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["node", "server.js"]
