# The site and the API in one container, for Google Cloud Run.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY . .
RUN npm run build

# Only the packages that the running app needs.
FROM node:24-alpine AS packages
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

FROM node:24-alpine
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY --from=packages /app ./
COPY --from=build /app/dist ./dist
COPY server.js start.js generateSitemap.js ./
COPY backend/src ./backend/src
COPY backend/seed ./backend/seed
USER node
EXPOSE 8080
CMD ["node", "start.js"]
