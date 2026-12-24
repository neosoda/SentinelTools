# SentinelTools — static production image (nginx, non-root)
# Build: docker build -t sentineltools .
# Run:   docker run -p 8080:8080 sentineltools

FROM node:22-alpine AS build
WORKDIR /app
# Playwright est une devDependency (tests E2E) : ne pas télécharger les navigateurs dans l'image
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY app/package.json app/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY app/ ./
RUN npm run build

FROM nginx:1.29-alpine AS runtime
# Utilisateur non-root ; rien à chown : nginx écrit uniquement dans /tmp (voir nginx-main.conf)
RUN addgroup -S sentinel && adduser -S sentinel -G sentinel \
 && rm -f /etc/nginx/conf.d/default.conf
COPY nginx-main.conf /etc/nginx/nginx.conf
COPY nginx.conf /etc/nginx/conf.d/sentineltools.conf
COPY legacy-redirects.conf /etc/nginx/conf.d/legacy-redirects.conf
COPY security-headers.inc /etc/nginx/conf.d/security-headers.inc
COPY --from=build /app/out /usr/share/nginx/html
USER sentinel
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null 2>&1 || exit 1
