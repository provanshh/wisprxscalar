# HelpMe: one image = the built web app + the API that serves it.
#   docker compose up   ->   http://localhost:8080
# No keys needed: voice runs on the browser's speech engine; optional keys come from .env (see .env.example).

# ---------- 1 · build the web app ----------
FROM node:22-slim AS web
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund || npm install --no-audit --no-fund
COPY index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json ./
COPY public ./public
COPY src ./src
# Optional build-time settings for the web app (empty = defaults)
ARG VITE_DEMO_VIDEO_URL=
ARG VITE_MAPBOX_TOKEN=
ENV VITE_DEMO_VIDEO_URL=$VITE_DEMO_VIDEO_URL VITE_MAPBOX_TOKEN=$VITE_MAPBOX_TOKEN
RUN npm run build

# ---------- 2 · API + built web app ----------
FROM node:22-slim
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --no-audit --no-fund || npm install --no-audit --no-fund
COPY server/ ./
COPY --from=web /app/dist /app/dist
ENV NODE_ENV=production PORT=4001 STATIC_DIR=/app/dist
EXPOSE 4001
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://localhost:'+(process.env.PORT||4001)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["npx", "tsx", "src/index.ts"]
