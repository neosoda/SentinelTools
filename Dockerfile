# SentinelTools — static production image (nginx, non-root)
# Build: docker build -t sentinelstudio .
# Run:   docker run -p 8080:8080 sentinelstudio

FROM node:22-alpine AS build
WORKDIR /app
# Playwright est une devDependency (tests E2E) : ne pas télécharger les navigateurs dans l'image
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY app/package.json app/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY app/ ./
RUN npm run build

FROM nginx:1.29-alpine AS runtime
# non-root user
RUN addgroup -S sentinel && adduser -S sentinel -G sentinel \
 && mkdir -p /var/cache/nginx /var/log/nginx /etc/nginx/conf.d \
 && chown -R sentinel:sentinel /var/cache/nginx /var/log/nginx /etc/nginx/conf.d /usr/share/nginx/html
COPY --from=build /app/out /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
USER sentinel
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null 2>&1 || exit 1
