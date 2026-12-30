FROM node:22-alpine AS bouw
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN node build.mjs && npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production DATA=/data
COPY --from=bouw /app/node_modules ./node_modules
COPY --from=bouw /app/dist ./dist
COPY --from=bouw /app/package.json /app/server.mjs ./
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=4s CMD wget -qO- http://127.0.0.1:3000/gezond || exit 1
CMD ["node", "server.mjs"]
