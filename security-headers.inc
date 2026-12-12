# Inclus dans chaque bloc qui utilise add_header (nginx n'hérite pas des add_header du parent dès qu'un enfant en déclare un).
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "no-referrer" always;
add_header Permissions-Policy "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
# CSP : seul trafic sortant autorisé = résolveurs DoH de l'allowlist (src/lib/network.ts). Les scripts inline sont requis
# par l'export statique Next.js (hydratation) ; 'wasm-unsafe-eval' pour les moteurs WASM ; blob: pour workers/aperçus locaux.
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; connect-src 'self' blob: data: https://dns.google https://cloudflare-dns.com https://dns.quad9.net:5053; frame-src 'self' blob: data:; child-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'" always;
