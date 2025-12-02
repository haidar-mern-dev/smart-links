# Frontend Dockerfile (Next.js)
FROM node:18-alpine AS base
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci

COPY . .

# Build stage
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Start
CMD ["npm", "start"]
