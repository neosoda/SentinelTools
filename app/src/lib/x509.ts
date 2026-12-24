// Lecture locale de certificats X.509 (PEM ou DER base64) et de clés publiques SSH.
import { base64ToBytes, bytesToHex, digest, type Bytes } from './bytes';

interface Node { tag: number; start: number; body: number; end: number }

function node(b: Uint8Array, start: number): Node {
  let len = b[start + 1], body = start + 2;
  if (len === undefined) throw new Error('Truncated ASN.1 data');
  if (len & 0x80) {
    const n = len & 0x7f;
    if (n < 1 || n > 4) throw new Error('Unsupported ASN.1 length');
    len = 0;
    for (let i = 0; i < n; i++) len = len * 256 + b[body++];
  }
  if (!(body + len <= b.length)) throw new Error('Truncated ASN.1 data');
  return { tag: b[start], start, body, end: body + len };
}
function children(b: Uint8Array, p: Node): Node[] {
  const out: Node[] = [];
  for (let o = p.body; o < p.end;) { const n = node(b, o); out.push(n); o = n.end; }
  return out;
}
function oid(b: Uint8Array, n: Node): string {
  const vals: number[] = [];
  let cur = 0;
  for (let i = n.body; i < n.end; i++) { cur = cur * 128 + (b[i] & 0x7f); if (!(b[i] & 0x80)) { vals.push(cur); cur = 0; } }
  const first = Math.min(2, Math.floor(vals[0] / 40));
  return [first, vals[0] - first * 40, ...vals.slice(1)].join('.');
}
const str = (b: Uint8Array, n: Node): string =>
  n.tag === 0x1e ? new TextDecoder('utf-16be').decode(b.slice(n.body, n.end)) : new TextDecoder().decode(b.slice(n.body, n.end));

const NAMES: Record<string, string> = {
  '2.5.4.3': 'CN', '2.5.4.5': 'serialNumber', '2.5.4.6': 'C', '2.5.4.7': 'L', '2.5.4.8': 'ST', '2.5.4.10': 'O', '2.5.4.11': 'OU', '1.2.840.113549.1.9.1': 'emailAddress', '0.9.2342.19200300.100.1.25': 'DC',
  '1.2.840.113549.1.1.1': 'RSA', '1.2.840.10045.2.1': 'EC', '1.3.101.112': 'Ed25519', '1.3.101.113': 'Ed448',
  '1.2.840.10045.3.1.7': 'P-256', '1.3.132.0.34': 'P-384', '1.3.132.0.35': 'P-521',
  '1.2.840.113549.1.1.5': 'SHA1-RSA', '1.2.840.113549.1.1.10': 'RSA-PSS', '1.2.840.113549.1.1.11': 'SHA256-RSA', '1.2.840.113549.1.1.12': 'SHA384-RSA', '1.2.840.113549.1.1.13': 'SHA512-RSA',
  '1.2.840.10045.4.3.2': 'ECDSA-SHA256', '1.2.840.10045.4.3.3': 'ECDSA-SHA384', '1.2.840.10045.4.3.4': 'ECDSA-SHA512',
};
const named = (o: string): string => NAMES[o] ?? o;

function rdn(b: Uint8Array, n: Node): string {
  return children(b, n).flatMap((set) => children(b, set)).map((atv) => { const [k, v] = children(b, atv); return `${named(oid(b, k))}=${str(b, v)}`; }).join(', ');
}
function time(b: Uint8Array, n: Node): Date {
  const s = str(b, n);
  const full = n.tag === 0x17 ? (Number(s.slice(0, 2)) >= 50 ? '19' : '20') + s : s;
  const d = new Date(`${full.slice(0, 4)}-${full.slice(4, 6)}-${full.slice(6, 8)}T${full.slice(8, 10)}:${full.slice(10, 12)}:${full.slice(12, 14)}Z`);
  if (Number.isNaN(d.getTime())) throw new Error('Invalid certificate date');
  return d;
}

export interface Certificate {
  der: Bytes; spki: Bytes; serial: string; subject: string; issuer: string; notBefore: Date; notAfter: Date;
  signature: string; key: string; san: string[]; isCa: boolean;
}

export function pemBlocks(text: string, label: string): Bytes[] {
  return [...text.matchAll(new RegExp(`-----BEGIN ${label}-----([\\s\\S]*?)-----END ${label}-----`, 'g'))].map((m) => base64ToBytes(m[1]));
}

export function parseCertificate(der: Bytes): Certificate {
  const root = node(der, 0);
  const [tbs, sig] = children(der, root);
  if (root.tag !== 0x30 || !tbs || tbs.tag !== 0x30 || !sig) throw new Error('Not an X.509 certificate');
  const f = children(der, tbs);
  const o = f[0].tag === 0xa0 ? 1 : 0;
  const [serial, , issuer, validity, subject, spki] = f.slice(o);
  if (!spki || spki.tag !== 0x30) throw new Error('Not an X.509 certificate');
  const [nb, na] = children(der, validity);
  const [alg, bits] = children(der, spki);
  const algParts = children(der, alg);
  const algName = named(oid(der, algParts[0]));
  let key = algName;
  if (algName === 'RSA') {
    const mod = children(der, node(der, bits.body + 1))[0];
    let first = mod.body;
    while (der[first] === 0) first++;
    key = `RSA ${(mod.end - first) * 8 - (Math.clz32(der[first]) - 24)} bits`;
  } else if (algName === 'EC' && algParts[1]?.tag === 6) key = `EC ${named(oid(der, algParts[1]))}`;
  const san: string[] = [];
  let isCa = false;
  const extBlock = f.find((n) => n.tag === 0xa3);
  if (extBlock) for (const ext of children(der, children(der, extBlock)[0])) {
    const parts = children(der, ext);
    const id = oid(der, parts[0]), val = parts[parts.length - 1];
    if (id === '2.5.29.17') for (const g of children(der, node(der, val.body))) {
      if (g.tag === 0x87) { const ip = der.slice(g.body, g.end); san.push(`IP:${ip.length === 4 ? ip.join('.') : bytesToHex(ip).match(/.{4}/g)?.join(':')}`); }
      else if (g.tag === 0x82) san.push(str(der, g));
      else if (g.tag === 0x81 || g.tag === 0x86) san.push(`${g.tag === 0x81 ? 'email' : 'URI'}:${str(der, g)}`);
    }
    if (id === '2.5.29.19') { const seq = node(der, val.body); const c = children(der, seq)[0]; isCa = c?.tag === 1 && der[c.body] !== 0; }
  }
  return {
    der, spki: der.slice(spki.start, spki.end), serial: bytesToHex(der.slice(serial.body, serial.end), ':').toUpperCase(),
    subject: rdn(der, subject), issuer: rdn(der, issuer), notBefore: time(der, nb), notAfter: time(der, na),
    signature: named(oid(der, children(der, sig)[0])), key, san, isCa,
  };
}

/** RDATA TLSA (RFC 6698) : selector 0 = certificat, 1 = clé publique ; type 0 = brut, 1 = SHA-256, 2 = SHA-512. */
export async function tlsaRdata(pem: string, usage: number, selector: number, matching: number): Promise<string> {
  const cert = pemBlocks(pem, 'CERTIFICATE')[0];
  const pub = pemBlocks(pem, 'PUBLIC KEY')[0];
  if (!cert && !pub) throw new Error('Paste a PEM certificate or public key');
  if (!cert && selector === 0) throw new Error('Selector 0 needs a full certificate');
  const data = selector === 0 ? cert : cert ? parseCertificate(cert).spki : pub;
  const out = matching === 0 ? data : await digest(matching === 1 ? 'SHA-256' : 'SHA-512', data);
  return `${usage} ${selector} ${matching} ${bytesToHex(out).toUpperCase()}`;
}

const SSHFP_ALG: Record<string, number> = { 'ssh-rsa': 1, 'ssh-dss': 2, 'ecdsa-sha2-nistp256': 3, 'ecdsa-sha2-nistp384': 3, 'ecdsa-sha2-nistp521': 3, 'ssh-ed25519': 4, 'ssh-ed448': 6 };
/** RDATA SSHFP (RFC 4255, 6594, 7479) depuis des lignes « type base64 commentaire » ou la sortie de ssh-keyscan. */
export async function sshfpRdata(text: string): Promise<{ type: string; rdata: string }[]> {
  const out: { type: string; rdata: string }[] = [];
  for (const line of text.split('\n')) {
    const m = line.match(/(?:^|\s)((?:ssh|ecdsa)-[a-z0-9-]+)\s+([A-Za-z0-9+/=]+)/);
    if (!m || line.trim().startsWith('#')) continue;
    const alg = SSHFP_ALG[m[1]];
    if (!alg) throw new Error(`Unsupported SSH key type: ${m[1]}`);
    const blob = base64ToBytes(m[2]);
    const inner = new TextDecoder().decode(blob.slice(4, 4 + m[1].length));
    if (inner !== m[1]) throw new Error('The key data does not match its declared type');
    out.push({ type: m[1], rdata: `${alg} 1 ${bytesToHex(await digest('SHA-1', blob)).toUpperCase()}` });
    out.push({ type: m[1], rdata: `${alg} 2 ${bytesToHex(await digest('SHA-256', blob)).toUpperCase()}` });
  }
  if (!out.length) throw new Error('Paste an OpenSSH public key (ssh-ed25519 AAAA…)');
  return out;
}
