// Analyse locale d'en-têtes HTTP collés (curl -I, DevTools) : sécurité, cookies, CORS, compression, cache.
export interface HttpHop { status: string; headers: [string, string][] }
export type Level = 'OK' | 'WARN' | 'FAIL' | 'INFO';
export interface Finding { level: Level; topic: string; detail: string }

export function parseHeaders(raw: string): HttpHop[] {
  const hops: HttpHop[] = [];
  for (const line of raw.replace(/\r/g, '').split('\n')) {
    const l = line.replace(/^[<>*]\s?/, '').trimEnd();
    if (/^HTTP\/[\d.]+\s+\d{3}/i.test(l)) { hops.push({ status: l, headers: [] }); continue; }
    const m = l.match(/^([A-Za-z0-9-]+):\s*(.*)$/);
    if (!m) continue;
    if (!hops.length) hops.push({ status: '', headers: [] });
    hops[hops.length - 1].headers.push([m[1].toLowerCase(), m[2]]);
  }
  return hops.filter((h) => h.status || h.headers.length);
}

export function auditHeaders(hop: HttpHop): Finding[] {
  const out: Finding[] = [];
  const all = (n: string) => hop.headers.filter(([k]) => k === n).map(([, v]) => v);
  const get = (n: string) => all(n).join(', ');
  const add = (level: Level, topic: string, detail: string) => out.push({ level, topic, detail });

  const hsts = get('strict-transport-security');
  const age = Number(hsts.match(/max-age=(\d+)/i)?.[1] ?? 0);
  if (!hsts) add('FAIL', 'Strict-Transport-Security', 'missing');
  else add(age >= 15552000 ? 'OK' : 'WARN', 'Strict-Transport-Security', `max-age=${age}${/includesubdomains/i.test(hsts) ? ', includeSubDomains' : ''}${age < 15552000 ? ' (below 180 days)' : ''}`);

  const csp = get('content-security-policy');
  if (!csp) add('FAIL', 'Content-Security-Policy', get('content-security-policy-report-only') ? 'report-only: not enforced' : 'missing');
  else {
    const weak = ["'unsafe-inline'", "'unsafe-eval'"].filter((w) => (csp.match(/(?:script-src|default-src)[^;]*/gi) ?? []).some((d) => d.includes(w)));
    add(weak.length ? 'WARN' : 'OK', 'Content-Security-Policy', weak.length ? `scripts allow ${weak.join(', ')}` : 'enforced');
  }
  const nosniff = get('x-content-type-options').toLowerCase() === 'nosniff';
  add(nosniff ? 'OK' : 'WARN', 'X-Content-Type-Options', nosniff ? 'nosniff' : 'missing');
  const xfo = get('x-frame-options');
  const framed = /frame-ancestors/i.test(csp);
  add(xfo || framed ? 'OK' : 'WARN', 'Clickjacking', framed ? 'CSP frame-ancestors' : xfo || 'no X-Frame-Options or frame-ancestors');
  add(get('referrer-policy') ? 'OK' : 'WARN', 'Referrer-Policy', get('referrer-policy') || 'missing');
  add(get('permissions-policy') ? 'OK' : 'INFO', 'Permissions-Policy', get('permissions-policy') || 'missing');
  for (const h of ['server', 'x-powered-by', 'x-aspnet-version']) if (/\d/.test(get(h))) add('WARN', h, `discloses a version: ${get(h)}`);

  for (const c of all('set-cookie')) {
    const [pair, ...attrs] = c.split(';').map((x) => x.trim());
    const flags = attrs.map((a) => a.toLowerCase());
    const name = pair.split('=')[0];
    const missing = [!flags.includes('secure') && 'Secure', !flags.includes('httponly') && 'HttpOnly', !flags.some((f) => f.startsWith('samesite=')) && 'SameSite'].filter(Boolean);
    const badNone = flags.includes('samesite=none') && !flags.includes('secure');
    const badPrefix = (name.startsWith('__Host-') && (!flags.includes('secure') || !flags.includes('path=/') || flags.some((f) => f.startsWith('domain=')))) || (name.startsWith('__Secure-') && !flags.includes('secure'));
    add(badNone || badPrefix ? 'FAIL' : missing.length ? 'WARN' : 'OK', `Cookie ${name}`, badPrefix ? 'invalid prefix requirements: rejected by browsers' : badNone ? 'SameSite=None without Secure: rejected by browsers' : missing.length ? `without ${missing.join(', ')}` : 'Secure, HttpOnly, SameSite');
  }

  const origin = get('access-control-allow-origin');
  const creds = get('access-control-allow-credentials').toLowerCase() === 'true';
  if (!origin) add('INFO', 'CORS', 'no cross-origin access');
  else if (origin === '*' && creds) add('FAIL', 'CORS', '"*" with credentials: rejected by browsers');
  else if (origin === 'null') add('FAIL', 'CORS', '"null" origin is allowed: sandboxed pages can read responses');
  else if (origin === '*') add('INFO', 'CORS', 'open to every origin, without credentials');
  else add(/origin/i.test(get('vary')) ? 'OK' : 'WARN', 'CORS', `${origin}${creds ? ', with credentials' : ''}${/origin/i.test(get('vary')) ? '' : ' (Vary: Origin missing)'}`);

  const type = get('content-type'), enc = get('content-encoding');
  if (enc) add('OK', 'Compression', enc);
  else if (/text|json|javascript|xml|svg/i.test(type)) add('WARN', 'Compression', `none for ${type.split(';')[0]}`);
  if (get('cache-control')) add('INFO', 'Cache-Control', get('cache-control'));
  if (get('location')) add(/^http:/i.test(get('location')) ? 'WARN' : 'INFO', 'Redirect', get('location'));
  return out;
}

export function scoreHeaders(f: Finding[]): number {
  return Math.max(0, 100 - f.reduce((n, x) => n + (x.level === 'FAIL' ? 20 : x.level === 'WARN' ? 7 : 0), 0));
}

// ---- Commandes pour les sondes impossibles depuis un navigateur ----
export const PROBES = ['http', 'tls', 'tcp-port', 'mail', 'dns-axfr', 'rdap-whois', 'ipv6'] as const;
export function probeCommands(kind: string, target: string, portText: string): string {
  const host = target.trim();
  if (!/^[a-z0-9._:-]+$/i.test(host) || host.startsWith('-')) throw new Error('Enter a host name or an IP address');
  const port = Number(portText || 443);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port must be 1-65535');
  const h = host.includes(':') ? `[${host}]` : host;
  const url = `https://${h}${port === 443 ? '' : `:${port}`}/`;
  const s = (rows: [string, string][]) => rows.map(([c, cmd]) => `# ${c}\n${cmd}`).join('\n\n');
  switch (kind) {
    case 'http': return s([
      ['Headers and redirects (paste into the HTTP headers analyzer)', `curl -sSIL ${url}`],
      ['CORS preflight', `curl -sSI -X OPTIONS -H "Origin: https://example.org" -H "Access-Control-Request-Method: GET" ${url}`],
      ['Compression', `curl -sSI -H "Accept-Encoding: br, gzip, zstd" ${url}`],
      ['Timings', `curl -sS -o /dev/null -w "dns %{time_namelookup}s  tcp %{time_connect}s  tls %{time_appconnect}s  ttfb %{time_starttransfer}s  total %{time_total}s\\n" ${url}`],
      ['Windows PowerShell', `(Invoke-WebRequest -Method Head -Uri "${url}").Headers`]]);
    case 'tls': return s([
      ['Certificate chain (paste into the certificate decoder)', `openssl s_client -connect ${h}:${port} -servername ${host} -showcerts </dev/null`],
      ['TLS versions', ['-tls1_3', '-tls1_2', '-tls1_1', '-tls1'].map((v) => `openssl s_client -connect ${h}:${port} -servername ${host} ${v} -brief </dev/null`).join('\n')],
      ['ALPN', `openssl s_client -connect ${h}:${port} -servername ${host} -alpn h2,http/1.1 </dev/null 2>/dev/null | grep ALPN`],
      ['OCSP stapling', `openssl s_client -connect ${h}:${port} -servername ${host} -status </dev/null 2>/dev/null | grep -A 17 "OCSP response"`],
      ['Accepted cipher suites', `nmap --script ssl-enum-ciphers -p ${port} ${host}`]]);
    case 'tcp-port': return s([
      ['Windows PowerShell', `Test-NetConnection -ComputerName ${host} -Port ${port}`],
      ['Linux / macOS', `nc -vz -w 5 ${host} ${port}`],
      ['Service banner', `nmap -sV -p ${port} ${host}`]]);
    case 'mail': return s([
      ['STARTTLS on port 25 (use the MX host)', `openssl s_client -connect ${h}:25 -starttls smtp -servername ${host} -brief </dev/null`],
      ['Submission (587) and SMTPS (465)', `openssl s_client -connect ${h}:587 -starttls smtp -brief </dev/null\nopenssl s_client -connect ${h}:465 -brief </dev/null`],
      ['Greylisting: a 4xx answer to RCPT, then 250 after a few minutes', `swaks --server ${host} --from test@example.org --to postmaster@${host} --quit-after RCPT`]]);
    case 'dns-axfr': return s([
      ['Name servers of the zone', `dig +short NS ${host}`],
      ['Zone transfer: must answer "Transfer failed"', `for ns in $(dig +short NS ${host}); do dig @$ns ${host} AXFR; done`],
      ['Full resolution path from the root', `dig +trace ${host}`],
      ['Windows PowerShell', `Resolve-DnsName -Name ${host} -Type NS`]]);
    case 'rdap-whois': return s([
      ['RDAP', `curl -sSL https://rdap.org/${/^(as)?\d+$/i.test(host) ? `autnum/${host.replace(/^as/i, '')}` : /:|^\d+(\.\d+){3}$/.test(host) ? `ip/${host}` : `domain/${host}`}`],
      ['WHOIS', `whois ${host}`],
      ['Certificate transparency', `curl -sS "https://crt.sh/?q=${host}&output=json"`]]);
    case 'ipv6': return s([
      ['Linux / macOS', `ping -6 -c 4 ${host}\ncurl -6 -sSI ${url}`],
      ['Windows PowerShell', `Test-Connection -ComputerName ${host} -Count 4\nping -6 ${host}`],
      ['Your own IPv6 address', 'curl -6 -sS https://ifconfig.co']]);
    default: throw new Error('Unknown probe');
  }
}
