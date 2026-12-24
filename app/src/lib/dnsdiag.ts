// Diagnostics DNS composés, exécutés uniquement via les résolveurs DoH de l'allowlist (network.ts).
import { dohQuery, parseIPv4 } from './network';
import { formatNet, parseIp, parseNet } from './ipset';

export interface Answer { name: string; type: number; data: string; ttl: number }
export interface Reply { status: number; ad: boolean; answers: Answer[]; authority: Answer[] }
export type Resolve = (name: string, type: string) => Promise<Reply>;

const TYPE_NUM: Record<string, number> = { A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, TXT: 16, AAAA: 28, DS: 43, DNSKEY: 48, CAA: 257 };
const records = (x: unknown): Answer[] => (Array.isArray(x) ? x : []).map((a: { name?: string; type?: number; data?: string; TTL?: number }) => ({ name: a.name ?? '', type: a.type ?? 0, data: a.data ?? '', ttl: a.TTL ?? 0 }));

export const doh: Resolve = async (name, type) => {
  const q = await dohQuery(name, type);
  return { status: Number(q.data?.Status ?? 0), ad: q.data?.AD === true, answers: records(q.data?.Answer), authority: records(q.data?.Authority) };
};
const only = (r: Reply, type: string): string[] => r.answers.filter((a) => a.type === TYPE_NUM[type]).map((a) => a.data);
export const cleanDomain = (s: string): string => s.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/:].*$/, '').replace(/\.$/, '');

/** Un TXT long arrive en plusieurs chaînes entre guillemets : elles se concatènent sans espace (RFC 7208 §3.3). */
export function joinTxt(data: string): string {
  const parts = data.match(/"(?:[^"\\]|\\.)*"/g);
  return parts ? parts.map((p) => p.slice(1, -1).replace(/\\(.)/g, '$1')).join('') : data;
}

// ---- SPF ----
export interface SpfReport { record: string; lookups: number; voids: number; ips: string[]; trace: string[]; warnings: string[]; all: string }

export async function evaluateSpf(domain: string, resolve: Resolve = doh): Promise<SpfReport> {
  const rep: SpfReport = { record: '', lookups: 0, voids: 0, ips: [], trace: [], warnings: [], all: '' };
  const ips = new Set<string>();
  const warn = (w: string) => { if (!rep.warnings.includes(w)) rep.warnings.push(w); };
  const addAddresses = async (host: string, c4: string, c6: string) => {
    const [a, aaaa] = await Promise.all([resolve(host, 'A'), resolve(host, 'AAAA')]);
    const found = [...only(a, 'A').map((x) => `${x}/${c4}`), ...only(aaaa, 'AAAA').map((x) => `${x}/${c6}`)];
    if (!found.length) { rep.voids++; warn(`No address for ${host}`); }
    for (const f of found) { const n = parseNet(f); if (n) ips.add(formatNet(n)); }
  };
  const visit = async (d: string, depth: number, stack: string[]): Promise<void> => {
    const txt = only(await resolve(d, 'TXT'), 'TXT').map(joinTxt).filter((t) => /^v=spf1(\s|$)/i.test(t));
    if (!txt.length) { if (depth) rep.voids++; warn(`No SPF record on ${d}`); return; }
    if (txt.length > 1) warn(`Several SPF records on ${d} (permerror)`);
    if (!depth) rep.record = txt[0];
    rep.trace.push(`${'  '.repeat(depth)}${d}: ${txt[0]}`);
    const terms = txt[0].split(/\s+/).slice(1).filter(Boolean);
    const hasAll = terms.some((t) => /^[+?~-]?all$/i.test(t));
    for (const term of terms) {
      const m = term.match(/^([+?~-]?)([a-z0-9]+)(?:[:=]([^/]*))?((?:\/\d+)?(?:\/\/\d+)?)$/i);
      const ip = term.match(/^([+?~-]?)ip([46]):(.+)$/i);
      if (ip) { const n = parseNet(ip[3]); if (n && String(n.v) === ip[2]) { if (!ip[1] || ip[1] === '+') ips.add(formatNet(n)); } else warn(`Invalid mechanism: ${term}`); continue; }
      if (!m) { warn(`Invalid mechanism: ${term}`); continue; }
      const mech = m[2].toLowerCase(), target = m[3] || d;
      const c4 = m[4].match(/^\/(\d+)/)?.[1] ?? '32', c6 = m[4].match(/\/\/(\d+)/)?.[1] ?? '128';
      if (mech === 'all') { if (!depth || stack[stack.length - 1] === '>') rep.all = (m[1] || '+') + 'all'; continue; }
      if (!['include', 'a', 'mx', 'ptr', 'exists', 'redirect'].includes(mech)) { if (!term.includes('=')) warn(`Unknown mechanism: ${term}`); continue; }
      if (mech === 'redirect' && hasAll) continue;
      rep.lookups++;
      if (rep.lookups > 30) { warn('Evaluation stopped after 30 lookups'); return; }
      if (target.includes('%')) { warn(`Macro not expanded: ${term}`); continue; }
      if (mech === 'include' || mech === 'redirect') {
        if (stack.includes(target)) { warn(`Loop on ${target}`); continue; }
        await visit(target, depth + 1, mech === 'redirect' && !depth ? [...stack, target, '>'] : [...stack, target]);
      } else if (mech === 'a') await addAddresses(target, c4, c6);
      else if (mech === 'mx') {
        const hosts = only(await resolve(target, 'MX'), 'MX').map((x) => x.split(/\s+/).pop()!.replace(/\.$/, '')).filter(Boolean);
        if (!hosts.length) { rep.voids++; warn(`No MX for ${target}`); }
        for (const h of hosts.slice(0, 10)) await addAddresses(h, c4, c6);
      } else warn(mech === 'ptr' ? 'The ptr mechanism is deprecated (RFC 7208)' : `Cannot be flattened: ${term}`);
    }
  };
  await visit(domain, 0, [domain]);
  if (rep.lookups > 10) warn(`${rep.lookups} DNS lookups: above the limit of 10 (permerror)`);
  if (rep.voids > 2) warn(`${rep.voids} void lookups: above the limit of 2`);
  if (rep.record && !rep.all) warn('No "all" mechanism: unlisted senders stay neutral');
  if (rep.all === '+all') warn('"+all" authorises the whole Internet');
  rep.ips = [...ips];
  return rep;
}

/** Enregistrement SPF aplati ; découpé en chaînes de 255 caractères par txtEscape à l'affichage. */
export const flattenSpf = (r: SpfReport): string => ['v=spf1', ...r.ips.map((n) => (n.includes(':') ? `ip6:${n.replace(/\/128$/, '')}` : `ip4:${n.replace(/\/32$/, '')}`)), r.all || '~all'].join(' ');

// ---- DMARC ----
export function parseTags(record: string): Record<string, string> {
  return Object.fromEntries(record.split(';').map((p) => p.trim()).filter(Boolean).map((p) => { const i = p.indexOf('='); return i < 0 ? [p.toLowerCase(), ''] : [p.slice(0, i).trim().toLowerCase(), p.slice(i + 1).trim()]; }));
}
export function auditDmarc(record: string): string[] {
  const t = parseTags(record), out: string[] = [];
  if (!['none', 'quarantine', 'reject'].includes(t.p)) out.push('Missing or invalid policy (p=)');
  if (t.p === 'none') out.push('p=none only monitors: spoofed mail is still delivered');
  if (t.pct && Number(t.pct) < 100) out.push(`Policy applied to ${t.pct}% of messages only`);
  if (!t.rua) out.push('No aggregate reports (rua=)');
  if (t.sp === 'none' && t.p !== 'none') out.push('Subdomains are not protected (sp=none)');
  return out;
}
/** Politique publiée sur le domaine, sinon sur le domaine parent (domaine organisationnel). */
export async function findDmarc(domain: string, resolve: Resolve = doh): Promise<{ at: string; record: string } | null> {
  const labels = domain.split('.');
  for (let i = 0; i <= labels.length - 2; i++) {
    const at = labels.slice(i).join('.');
    const rec = only(await resolve(`_dmarc.${at}`, 'TXT'), 'TXT').map(joinTxt).find((x) => /^v=DMARC1/i.test(x));
    if (rec) return { at, record: rec };
  }
  return null;
}

// ---- CAA ----
/** CAA est parfois renvoyé au format générique « \# longueur hex » (RFC 3597). */
export function decodeCaa(data: string): string {
  const m = data.match(/^\\#\s+\d+\s+([0-9a-f\s]+)$/i);
  if (!m) return data;
  const b = (m[1].replace(/\s/g, '').match(/../g) ?? []).map((x) => parseInt(x, 16));
  const s = String.fromCharCode(...b.slice(2));
  return `${b[0]} ${s.slice(0, b[1])} "${s.slice(b[1])}"`;
}
/** CAA effectif : premier jeu non vide en remontant vers la racine (RFC 8659 §3). */
export async function effectiveCaa(domain: string, resolve: Resolve = doh): Promise<{ at: string; records: string[] } | null> {
  const labels = domain.split('.');
  for (let i = 0; i < labels.length; i++) {
    const at = labels.slice(i).join('.');
    const recs = only(await resolve(at, 'CAA'), 'CAA').map(decodeCaa);
    if (recs.length) return { at, records: recs };
  }
  return null;
}

// ---- Délégation, SOA, colle ----
export interface Delegation { chain: { zone: string; ns: string[]; ds: boolean }[]; ns: { host: string; ips: string[]; inZone: boolean }[]; soa: string[]; warnings: string[] }

export function soaSerialInfo(serial: string): string {
  const m = serial.match(/^(\d{4})(\d{2})(\d{2})(\d{2})$/);
  if (m && Number(m[1]) >= 1990 && Number(m[2]) >= 1 && Number(m[2]) <= 12 && Number(m[3]) >= 1 && Number(m[3]) <= 31) return `${m[1]}-${m[2]}-${m[3]} #${Number(m[4])}`;
  const n = Number(serial);
  if (n > 1e9 && n < 2e9) return `${new Date(n * 1000).toISOString().slice(0, 16)}Z (Unix)`;
  return 'incremental';
}

export async function inspectDelegation(domain: string, resolve: Resolve = doh): Promise<Delegation> {
  const labels = domain.split('.');
  const chain: Delegation['chain'] = [];
  const warnings: string[] = [];
  for (let i = labels.length - 1; i >= 0; i--) {
    const zone = labels.slice(i).join('.');
    const [ns, ds] = await Promise.all([resolve(zone, 'NS'), resolve(zone, 'DS')]);
    const hosts = only(ns, 'NS').map((x) => x.replace(/\.$/, '').toLowerCase()).sort();
    if (hosts.length) chain.push({ zone, ns: hosts, ds: only(ds, 'DS').length > 0 });
  }
  const last = chain[chain.length - 1];
  const zone = last?.zone ?? domain;
  const soa = (only(await resolve(zone, 'SOA'), 'SOA')[0] ?? '').split(/\s+/).filter(Boolean);
  const ns = await Promise.all((last?.ns ?? []).map(async (host) => {
    const [a, aaaa] = await Promise.all([resolve(host, 'A'), resolve(host, 'AAAA')]);
    return { host, ips: [...only(a, 'A'), ...only(aaaa, 'AAAA')], inZone: host === zone || host.endsWith(`.${zone}`) };
  }));
  if (!last) warnings.push('No NS record found');
  if (ns.length === 1) warnings.push('Only one name server (RFC 2182 recommends at least two)');
  for (const n of ns) if (!n.ips.length) warnings.push(`${n.host} does not resolve`);
  if (ns.length > 1 && ns.every((n) => n.inZone)) warnings.push('All name servers are inside the zone: glue records are mandatory at the parent');
  if (soa.length >= 7) {
    const [refresh, retry, expire, min] = soa.slice(3, 7).map(Number);
    if (retry >= refresh) warnings.push('SOA retry should be lower than refresh');
    if (expire < 604800) warnings.push('SOA expire is below 7 days');
    if (min > 86400) warnings.push('SOA negative TTL is above 1 day');
  }
  return { chain, ns, soa, warnings };
}

// ---- ASN (zones DNS publiques de Team Cymru, interrogées via DoH) ----
export interface AsnInfo { query: string; origins: { asn: string; prefix: string; country: string; registry: string; date: string; name: string }[] }
const cymru = (t: string): string[] => joinTxt(t).split('|').map((x) => x.trim());

export async function lookupAsn(input: string, resolve: Resolve = doh): Promise<AsnInfo> {
  const as = input.trim().match(/^(?:AS)?(\d{1,10})$/i);
  const nameOf = async (asn: string) => cymru(only(await resolve(`AS${asn}.asn.cymru.com`, 'TXT'), 'TXT')[0] ?? '');
  if (as) {
    const [, country = '', registry = '', date = '', name = ''] = await nameOf(as[1]);
    if (!name) throw new Error('Unknown AS number');
    return { query: `AS${as[1]}`, origins: [{ asn: as[1], prefix: '', country, registry, date, name }] };
  }
  const ip = parseIp(input);
  if (!ip) throw new Error('Enter an IP address or an AS number');
  const host = ip.v === 4 ? `${input.trim().split('.').reverse().join('.')}.origin.asn.cymru.com` : `${[...ip.n.toString(16).padStart(32, '0')].reverse().join('.')}.origin6.asn.cymru.com`;
  const rows = only(await resolve(host, 'TXT'), 'TXT').map(cymru);
  if (!rows.length) throw new Error('This address is not announced on the Internet');
  const origins = await Promise.all(rows.flatMap(([asns, prefix, country, registry, date]) => asns.split(/\s+/).map(async (asn) => ({ asn, prefix, country, registry, date, name: (await nameOf(asn))[4] ?? '' }))));
  return { query: input.trim(), origins };
}

/** Une réponse DoH n'est exploitable que pour une IPv4 bien formée. */
export const isV4 = (s: string): boolean => parseIPv4(s) !== null;
