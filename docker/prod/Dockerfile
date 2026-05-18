FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci --legacy-peer-deps

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

FROM node:22-alpine AS production

ENV NODE_ENV=production

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev --ignore-scripts --legacy-peer-deps

COPY --from=builder /app/dist ./dist

RUN chown -R node:node /app

USER node

EXPOSE 5500

CMD ["node", "dist/server.js"]