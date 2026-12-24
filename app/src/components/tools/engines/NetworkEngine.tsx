'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, Dices, Play } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import * as N from '@/lib/network';
import { doh } from '@/lib/dnsdiag';
import { parseIp, ptrName } from '@/lib/ipset';
import { useLang } from '@/lib/LangContext';
import { netLabel } from '@/lib/netLabels';
import { NETWORK_SPECS_EXTRA, type Out, type Row, type Spec, type Val } from './networkSpecsExtra';

const err = (m: string): Out => ({ error: m });

export const SPECS: Record<string, Spec> = {
  'ipv4-subnet-calculator': {
    fields: [{ id: 'cidr', label: 'CIDR block, or IP and mask', def: '192.168.1.0/24', ph: '10.0.0.0/8, 10.0.0.0 255.0.0.0' }],
    run: (v) => {
      const i = N.cidrInfo(v.cidr);
      if (!i) return err('Enter a valid IPv4 CIDR, e.g. 192.168.1.0/24');
      return { rows: [
        ['Network address', i.network], ['Broadcast address', i.broadcast],
        ['First usable host', i.firstHost], ['Last usable host', i.lastHost],
        ['Subnet mask', i.netmask], ['Wildcard mask', i.wildcard],
        ['Prefix', `/${i.prefix}`], ['Total addresses', String(i.totalAddresses)],
        ['Usable hosts', String(i.usableHosts)], ['Class', i.ipClass], ['Type', i.ipType],
        ['Binary netmask', i.binaryNetmask],
      ] };
    },
  },
  'ipv6-subnet-calculator': {
    fields: [{ id: 'cidr', label: 'IPv6 prefix', def: '2001:db8::/32', ph: '2001:db8::/48' }],
    run: (v) => {
      const i = N.ipv6PrefixInfo(v.cidr);
      if (!i) return err('Enter a valid IPv6 prefix, e.g. 2001:db8::/48');
      return { rows: [
        ['Network', i.network], ['Prefix length', `/${i.prefix}`],
        ['Range start', i.rangeStart], ['Range end', i.rangeEnd], ['Total addresses', i.total],
      ] };
    },
  },
  'vlsm-calculator': {
    fields: [
      { id: 'base', label: 'Base CIDR', def: '192.168.0.0/24' },
      { id: 'hosts', label: 'Hosts needed per subnet (comma separated)', def: '50, 20, 20, 10' },
    ],
    run: (v) => {
      const counts = v.hosts.split(/[,\s]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0);
      const res = N.vlsmAllocate(v.base, counts);
      if (!res) return err('Cannot allocate: check base CIDR and host counts');
      return { text: res.map((r) => `${r.cidr}  (${r.hosts} hosts)  ${r.network} - ${r.broadcast}`).join('\n') };
    },
  },
  'subnet-planner': {
    fields: [
      { id: 'base', label: 'Base CIDR', def: '10.0.0.0/24' },
      { id: 'hosts', label: 'Hosts per subnet (comma separated)', def: '60, 28, 12' },
    ],
    run: (v) => {
      const counts = v.hosts.split(/[,\s]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0);
      const res = N.vlsmAllocate(v.base, counts);
      if (!res) return err('Cannot plan: check inputs');
      const p = N.parseCidr(v.base)!;
      const [, baseEnd] = N.cidrToRange(p.ip, p.prefix);
      const used = res.reduce((acc, r) => { const q = N.parseCidr(r.cidr)!; return acc + (N.cidrToRange(q.ip, q.prefix)[1] - N.cidrToRange(q.ip, q.prefix)[0] + 1); }, 0);
      const total = baseEnd - N.cidrToRange(p.ip, p.prefix)[0] + 1;
      return {
        text: res.map((r) => `${r.cidr.padEnd(20)} hosts=${r.hosts}`).join('\n'),
        rows: [['Subnets', String(res.length)], ['Addresses used', `${used} / ${total}`], ['Utilization', `${Math.round((used / total) * 100)}%`]],
      };
    },
  },
  'cidr-mask-converter': {
    fields: [
      { id: 'mode', label: 'Direction', type: 'select', options: ['prefix-to-mask', 'mask-to-prefix'], def: 'prefix-to-mask' },
      { id: 'value', label: 'Value', def: '24', ph: '24 or 255.255.255.0' },
    ],
    run: (v) => {
      if (v.mode === 'prefix-to-mask') {
        const p = parseInt(v.value, 10);
        if (!(p >= 0 && p <= 32)) return err('Prefix must be 0-32');
        const m = N.prefixToMask(p);
        return { rows: [['Prefix', `/${p}`], ['Subnet mask', N.intToIPv4(m)], ['Wildcard', N.intToIPv4(N.u32(~m))]] };
      }
      const m = N.parseIPv4(v.value);
      if (m === null) return err('Invalid mask');
      const p = N.maskToPrefix(m);
      if (p < 0) return err('Mask is not contiguous');
      return { rows: [['Subnet mask', v.value.trim()], ['Prefix', `/${p}`], ['Wildcard', N.intToIPv4(N.u32(~m))]] };
    },
  },
  'cidr-wildcard': {
    fields: [{ id: 'prefix', label: 'Prefix length', type: 'number', def: '20' }],
    run: (v) => {
      const p = parseInt(v.prefix, 10);
      if (!(p >= 0 && p <= 32)) return err('Prefix must be 0-32');
      const m = N.prefixToMask(p);
      const wild = N.u32(~m);
      const rows: Row[] = [
        ['Prefix', '/' + p],
        ['Wildcard mask', N.intToIPv4(wild)],
        ['Binary', N.bin32(wild)],
      ];
      return { rows };
    },
  },
  'ipv6-expand': {
    fields: [{ id: 'ip', label: 'IPv6 address', def: '2001:db8::1' }],
    run: (v) => {
      const x = N.parseIPv6(v.ip);
      if (x === null) return err('Invalid IPv6 address');
      return { rows: [['Expanded', N.ipv6ToExpanded(x)], ['Compressed', N.ipv6ToCompressed(x)]] };
    },
  },
  'ipv6-compress': {
    fields: [{ id: 'ip', label: 'IPv6 address (expanded ok)', def: '2001:0db8:0000:0000:0000:0000:0000:0001' }],
    run: (v) => {
      const x = N.parseIPv6(v.ip);
      if (x === null) return err('Invalid IPv6 address');
      return { rows: [['Compressed (RFC 5952)', N.ipv6ToCompressed(x)], ['Expanded', N.ipv6ToExpanded(x)]] };
    },
  },
  'ipv6-normalize': {
    fields: [{ id: 'ip', label: 'IPv6 address', def: 'FE80:0000:0000:0000:0202:B3FF:FE1E:8329%eth0' }],
    run: (v) => {
      const x = N.parseIPv6(v.ip);
      if (x === null) return err('Invalid IPv6 address');
      return { rows: [['Normalized', N.ipv6ToCompressed(x)]] };
    },
  },
  'ipv6-zone-id': {
    fields: [{ id: 'ip', label: 'IPv6 address with zone', def: 'fe80::1%eth0' }],
    run: (v) => {
      const m = v.ip.trim().match(/^(.*)%(.+)$/);
      const addr = m ? m[1] : v.ip;
      const x = N.parseIPv6(addr);
      if (x === null) return err('Invalid IPv6 address');
      return { rows: [['Address', N.ipv6ToCompressed(x)], ['Zone ID / scope', m ? m[2] : '(none)']] };
    },
  },
  'ipv4-to-ipv6': {
    fields: [
      { id: 'ip', label: 'IPv4 address', def: '203.0.113.7' },
      { id: 'mode', label: 'Embedding', type: 'select', options: ['ipv4-mapped', 'nat64'], def: 'ipv4-mapped' },
      { id: 'prefix', label: 'NAT64 prefix (if nat64)', def: '64:ff9b::/96' },
    ],
    run: (v) => {
      if (v.mode === 'ipv4-mapped') {
        const r = N.ipv4ToIPv6Mapped(v.ip);
        return r ? { rows: [['IPv4-mapped IPv6', r]] } : err('Invalid IPv4');
      }
      const r = N.ipv4ToNat64(v.ip, v.prefix);
      return r ? { rows: [['NAT64 IPv6', r], ['Prefix', v.prefix]] } : err('Invalid IPv4 or prefix');
    },
  },
  'ipv6-to-ipv4': {
    fields: [{ id: 'ip', label: 'IPv6 address', def: '::ffff:203.0.113.7' }],
    run: (v) => {
      const x = N.parseIPv6(v.ip);
      if (x === null) return err('Invalid IPv6');
      if ((x >> 32n) === 0xffffn) return { rows: [['Embedded IPv4 (mapped)', N.intToIPv4(Number(x & 0xffffffffn))]] };
      // NAT64 64:ff9b::/96
      const nat64Prefix = N.parseIPv6('64:ff9b::');
      if (nat64Prefix !== null && (x >> 32n) === (nat64Prefix >> 32n)) {
        return { rows: [['Embedded IPv4 (NAT64)', N.intToIPv4(Number(x & 0xffffffffn))]] };
      }
      return err('Address has no embedded IPv4 (not ::ffff:x.x.x.x nor 64:ff9b::/96)');
    },
  },
  'ipv6-link-local': {
    fields: [{ id: 'mac', label: 'MAC address', def: '00:1A:2B:3C:4D:5E' }],
    run: (v) => {
      const ll = N.eui64ToLinkLocal(v.mac);
      return ll ? { rows: [['Link-local address', ll]] } : err('Invalid MAC address');
    },
  },
  'nat64-address': {
    fields: [{ id: 'ip', label: 'IPv4 address', def: '203.0.113.7' }, { id: 'prefix', label: 'NAT64 prefix', def: '64:ff9b::/96' }],
    run: (v) => {
      const r = N.ipv4ToNat64(v.ip, v.prefix);
      return r ? { rows: [['NAT64 IPv6', r]] } : err('Invalid input');
    },
  },
  'ula-generator': {
    fields: [],
    run: () => ({ rows: [['ULA (fd00::/8)', N.generateULA()]] }),
  },
  'ip-validator': {
    fields: [{ id: 'v', label: 'Value', def: '2001:db8::/32', ph: 'IP, IPv6 or CIDR' }],
    run: (v) => {
      const s = v.v.trim();
      const rows: Row[] = [];
      rows.push(['IPv4', N.isValidIPv4(s) ? 'valid' : 'no']);
      rows.push(['IPv6', N.isValidIPv6(s) ? 'valid' : 'no']);
      rows.push(['IPv4 CIDR', N.parseCidr(s) ? 'valid' : 'no']);
      const p6 = s.split('/');
      rows.push(['IPv6 prefix', N.parseIPv6(p6[0]) !== null && p6[1] !== undefined && parseInt(p6[1], 10) <= 128 ? 'valid' : 'no']);
      return { rows };
    },
  },
  'mac-formats': {
    fields: [{ id: 'mac', label: 'MAC address', def: '00:1A:2B:3C:4D:5E' }],
    run: (v) => {
      const r = N.macFormats(v.mac);
      return r ? { rows: r.map((x) => [x.label, x.value] as Row) } : err('Invalid MAC address');
    },
  },
  'dns-bulk-a-aaaa': {
    fields: [
      { id: 'hosts', label: 'Hostnames (one per line)', type: 'textarea', def: 'www\nmail\napi' },
      { id: 'domain', label: 'Domain', def: 'example.com' },
      { id: 'ip', label: 'IPv4', def: '203.0.113.10' },
      { id: 'ip6', label: 'IPv6 (optional)', def: '2001:db8::10' },
    ],
    run: (v) => {
      const lines: string[] = [];
      for (const h of v.hosts.split('\n').map((x) => x.trim()).filter(Boolean)) {
        const name = h.includes('.') ? h : `${h}.${v.domain}`;
        lines.push(N.buildDnsRecord('A', { name, value: v.ip })!);
        if (N.parseIPv6(v.ip6)) lines.push(N.buildDnsRecord('AAAA', { name, value: v.ip6 })!);
      }
      return { text: lines.join('\n') };
    },
  },
  'spf-builder': {
    fields: [
      { id: 'mechs', label: 'Mechanisms', type: 'textarea', def: 'a mx ip4:203.0.113.0/24 -all' },
    ],
    run: (v) => ({ text: N.buildSpf(v.mechs.split(/\s+/).filter(Boolean)) }),
  },
  'dmarc-builder': {
    fields: [
      { id: 'policy', label: 'Policy', type: 'select', options: ['none', 'quarantine', 'reject'], def: 'quarantine' },
      { id: 'pct', label: 'Percentage', type: 'number', def: '100' },
      { id: 'rua', label: 'Aggregate reports (rua)', def: 'dmarc@example.com' },
      { id: 'sp', label: 'Subdomain policy (optional)', def: '' },
    ],
    run: (v) => ({ text: `_dmarc 3600 IN TXT "${N.buildDmarc(v.policy, parseInt(v.pct, 10) || 100, v.rua, undefined, v.sp || undefined)}"` }),
  },
  'dns-txt-escape': {
    fields: [{ id: 's', label: 'Text', type: 'textarea', def: 'v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAverylongkey...' }],
    run: (v) => {
      const chunks = N.txtEscape(v.s);
      return { text: chunks.join(' '), rows: [['Chunks', String(chunks.length)], ['Max chunk length', '255']] };
    },
  },
  'dns-label-normalizer': {
    fields: [{ id: 'name', label: 'DNS name', def: 'WwW.Example.COM.' }],
    run: (v) => {
      const name = v.name.trim().replace(/\.$/, '');
      const labels = name.split('.');
      const problems: string[] = [];
      labels.forEach((l, i) => {
        if (l.length === 0) problems.push(`label ${i + 1} is empty`);
        if (l.length > 63) problems.push(`label ${i + 1} exceeds 63 chars`);
        if (!/^[a-z0-9-]+$/i.test(l)) problems.push(`label ${i + 1} has invalid characters`);
        if (l.startsWith('-') || l.endsWith('-')) problems.push(`label ${i + 1} starts/ends with hyphen`);
      });
      if (name.length > 253) problems.push('name exceeds 253 chars');
      return { rows: [['Normalized', name.toLowerCase() + '.'], ['Labels', String(labels.length)], ['Problems', problems.join('; ') || 'none']] };
    },
  },
  'dns-record-validator': {
    fields: [{ id: 'rec', label: 'Record line', type: 'textarea', def: 'example.com 3600 IN MX 10 mail.example.com' }],
    run: (v) => {
      const parts = v.rec.trim().split(/\s+/);
      const problems: string[] = [];
      if (parts.length < 4) problems.push('need at least: name ttl IN type');
      const ttlIdx = parts.findIndex((p) => /^\d+$/.test(p));
      if (ttlIdx < 0) problems.push('missing numeric TTL');
      if (parts[ttlIdx + 1]?.toUpperCase() !== 'IN') problems.push('missing IN class');
      const type = parts[ttlIdx + 2]?.toUpperCase();
      const known = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SRV', 'CAA', 'PTR', 'SOA', 'NAPTR', 'DS', 'DNSKEY', 'RRSIG', 'TLSA', 'SSHFP', 'SVCB', 'HTTPS', 'SPF'];
      if (type && !known.includes(type)) problems.push(`unknown type ${type}`);
      if (type === 'A' && parts[ttlIdx + 3] && !N.isValidIPv4(parts[ttlIdx + 3])) problems.push('A record rdata is not a valid IPv4');
      if (type === 'AAAA' && parts[ttlIdx + 3] && !N.isValidIPv6(parts[ttlIdx + 3])) problems.push('AAAA record rdata is not a valid IPv6');
      return { rows: [['Type', type ?? '?'], ['Problems', problems.join('; ') || 'none — looks valid']] };
    },
  },
  'dns-ttl': {
    fields: [{ id: 'secs', label: 'Seconds', type: 'number', def: '86400' }],
    run: (v) => {
      const s = parseInt(v.secs, 10);
      if (!Number.isFinite(s) || s < 0) return err('Enter seconds ≥ 0');
      const r100 = (n: number) => String(Math.round(n * 100) / 100);
      return { rows: [['Human', N.ttlHuman(s)], ['Seconds', String(s)], ['Minutes', r100(s / 60)], ['Hours', r100(s / 3600)], ['Days', r100(s / 86400)]] };
    },
  },
  'dhcp-lease': {
    fields: [{ id: 'secs', label: 'Lease duration (seconds)', type: 'number', def: '86400' }],
    run: (v) => {
      const s = parseInt(v.secs, 10);
      if (!Number.isFinite(s) || s <= 0) return err('Enter a positive duration');
      const r = N.dhcpLeaseInfo(s);
      return { rows: [['Lease (T)', r.lease], ['Renewal T1 (50%)', r.t1], ['Rebinding T2 (87.5%)', r.t2]] };
    },
  },
  'dhcpv6-iaid': {
    fields: [{ id: 'mac', label: 'MAC address', def: '00:1A:2B:3C:4D:5E' }],
    run: (v) => {
      const r = N.iaidFromMac(v.mac);
      return r ? { rows: [['IAID (hex)', r]] } : err('Invalid MAC');
    },
  },
  'dns-lookup': {
    network: true,
    fields: [
      { id: 'name', label: 'Domain', def: 'example.com' },
      { id: 'type', label: 'Record type', type: 'select', options: ['A', 'AAAA', 'MX', 'TXT', 'NS', 'SOA', 'CNAME', 'CAA', 'SRV'], def: 'A' },
    ],
    run: async (v) => {
      const q = await N.dohQuery(v.name, v.type);
      if (q.error) return err(q.error);
      const answers = ((q.data?.Answer as { name?: string; type?: number; data?: string }[] | undefined) ?? []).map((a) => a.data ?? '');
      return { rows: [['Resolver', 'dns.google (DoH)'], ['Latency', q.ms + ' ms'], ['Status', String(q.data?.Status ?? 0)], ['Answers', String(answers.length)]], text: answers.join('\n') || '(no answers)' };
    },
  },
  'dns-propagation': {
    network: true,
    fields: [{ id: 'name', label: 'Domain', def: 'example.com' }, { id: 'type', label: 'Type', type: 'select', options: ['A', 'AAAA', 'MX', 'TXT', 'NS'], def: 'A' }],
    run: async (v) => {
      const res = await N.dohMulti(v.name, v.type);
      return { text: res.map((r) => `${r.resolver}: ${r.error ? 'error ' + r.error : r.answers.join(', ') || '(none)'} (${r.ms} ms)`).join('\n') };
    },
  },
  'dns-reverse-lookup': {
    network: true,
    fields: [{ id: 'ip', label: 'IPv4 or IPv6 address', def: '8.8.8.8' }],
    run: async (v) => {
      const ip = parseIp(v.ip);
      if (!ip) return err('Invalid IP address');
      const name = ptrName(ip.v, ip.n);
      const names = (await doh(name, 'PTR')).answers.filter((a) => a.type === 12).map((a) => a.data);
      // Confirmation directe : le nom doit résoudre vers la même adresse (exigé par les serveurs de messagerie).
      const back = names[0] ? (await doh(names[0], ip.v === 4 ? 'A' : 'AAAA')).answers.some((a) => parseIp(a.data)?.n === ip.n) : false;
      return { rows: [['PTR name', name], ['PTR record', names.join(', ') || '(none)'], ['Resolves back to the address', back ? 'YES' : 'NO']] };
    },
  },
  'dns-query-performance': {
    network: true,
    fields: [{ id: 'name', label: 'Domain', def: 'google.com' }],
    run: async (v) => {
      const res = await N.dohMulti(v.name, 'A');
      const rows: Row[] = res.map((r) => [r.resolver, r.error ? 'error' : r.ms + ' ms']);
      const ok = res.filter((r) => !r.error);
      if (ok.length) rows.push(['Average', Math.round(ok.reduce((a, r) => a + r.ms, 0) / ok.length) + ' ms']);
      return { rows };
    },
  },
  'dns-mx-health': {
    network: true,
    fields: [{ id: 'domain', label: 'Domain', def: 'gmail.com' }],
    run: async (v) => {
      const q = await N.dohQuery(v.domain, 'MX');
      const mxs = ((q.data?.Answer as { data?: string }[] | undefined) ?? []).map((a) => (a.data ?? '').replace(/\.$/, ''));
      const rows: Row[] = [['MX count', String(mxs.length)]];
      const lines: string[] = [];
      for (const mx of mxs) {
        const host = mx.split(/\s+/).pop() ?? '';
        const a = await N.dohQuery(host, 'A');
        const ips = ((a.data?.Answer as { data?: string }[] | undefined) ?? []).map((x) => x.data ?? '');
        lines.push(`${mx} → ${ips.join(', ') || 'no A record'}`);
        rows.push([host, ips.join(', ') || 'no A']);
      }
      return { rows, text: lines.join('\n') };
    },
  },
  'dnsbl-check': {
    network: true,
    fields: [{ id: 'ip', label: 'IPv4 address', def: '127.0.0.2' }, { id: 'zone', label: 'DNSBL zone', def: 'zen.spamhaus.org' }],
    run: async (v) => {
      try {
        const r = await N.dnsblCheck(v.ip, v.zone);
        return { rows: [['Listed on ' + v.zone, r.listed ? 'YES (' + r.answers.join(', ') + ')' : 'NO']] };
      } catch (e) { return err((e as Error).message); }
    },
  },
};

Object.assign(SPECS, NETWORK_SPECS_EXTRA);

SPECS['cidr-splitter'] = {
  fields: [{ id: 'cidr', label: 'Network to split', def: '10.0.0.0/16' }, { id: 'count', label: 'Number of subnets', type: 'number', def: '4' }],
  run: (v) => {
    const n = parseInt(v.count, 10);
    if (!Number.isFinite(n) || n < 1 || n > 65536) return err('Subnet count must be between 1 and 65536');
    const res = N.splitCidr(v.cidr, n);
    if (!res) return err('Cannot split: invalid CIDR or prefix would exceed /32');
    return { text: res.join('\n'), rows: [['Subnets', String(res.length)], ['New prefix', res[0].slice(res[0].indexOf('/'))]] };
  },
};
const REGENERATE = new Set(['random-ip', 'dkim-keygen']);

export function NetworkEngine({ tool }: ToolEngineProps) {
  const slug = tool.slug;
  const spec = SPECS[slug];
  const [vals, setVals] = useState<Val>(() => {
    const v: Val = {};
    spec?.fields.forEach((f) => { v[f.id] = f.def ?? (f.type === 'select' ? f.options?.[0] ?? '' : ''); });
    return v;
  });
  const { t, lang } = useLang();
  const runId = useRef(0);
  const [out, setOut] = useState<Out | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!spec) return;
    // Une exécution plus récente rend les précédentes caduques (réponses DoH ou clés RSA tardives).
    const id = ++runId.current;
    setBusy(true);
    try {
      const r = await spec.run(vals, lang);
      if (id === runId.current) setOut(r);
    } catch (e) {
      if (id === runId.current) setOut(err((e as Error).message));
    } finally {
      if (id === runId.current) setBusy(false);
    }
  };

  useEffect(() => {
    const v: Val = {};
    spec?.fields.forEach((f) => { v[f.id] = f.def ?? (f.type === 'select' ? f.options?.[0] ?? '' : ''); });
    setVals(v);
    setOut(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (!spec) return;
    // Requête DoH : aucun envoi pendant la saisie ; un résultat devenu obsolète est effacé.
    if (spec.network) { runId.current++; setBusy(false); setOut(null); } else run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(vals), slug, lang]);

  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const copyText = [out?.table?.map((r) => r.map((c) => netLabel(c, lang)).join('\t')).join('\n'), out?.text].filter(Boolean).join('\n\n');

  if (!spec) {
    return (
      <div className="card p-6 text-[14px] text-[var(--ink-2)]">
        This network tool is registered but has no engine yet: <code>{slug}</code>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="card p-5 space-y-4">
        {spec.fields.filter((f) => !f.when || f.when(vals)).map((f) => (
          <div key={f.id}>
            <label className="mb-1.5 block text-[12px] font-extrabold text-[var(--ink-2)]">{netLabel(f.label, lang)}</label>
            {f.type === 'textarea' ? (
              <textarea
                className="jk-input w-full font-mono text-[13px]"
                rows={spec.textAreaRows ?? 4}
                placeholder={f.ph}
                value={vals[f.id] ?? ''}
                onChange={(e) => setVals((s) => ({ ...s, [f.id]: e.target.value }))}
              />
            ) : f.type === 'select' ? (
              <select
                className="jk-select w-full"
                value={vals[f.id] ?? ''}
                onChange={(e) => setVals((s) => ({ ...s, [f.id]: e.target.value }))}
              >
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input
                type={f.type === 'number' ? 'number' : 'text'}
                className="jk-input w-full font-mono text-[13px]"
                placeholder={f.ph}
                value={vals[f.id] ?? ''}
                onChange={(e) => setVals((s) => ({ ...s, [f.id]: e.target.value }))}
              />
            )}
          </div>
        ))}
        <div className="flex gap-2">
          <button type="button" onClick={run} disabled={busy} className="jk-btn jk-btn-primary inline-flex items-center gap-2 px-4 py-2 text-[13px]">
            <Play className="size-3.5" /> {busy ? t('working') : t('run')}
          </button>
          {(spec.fields.length === 0 || REGENERATE.has(slug)) && (
            <button type="button" onClick={run} className="jk-btn inline-flex items-center gap-2 px-4 py-2 text-[13px]">
              <Dices className="size-3.5" /> {t('generateNew')}
            </button>
          )}
        </div>
        {out?.error && (
          <div className="rounded-[8px] border border-red-300 bg-red-50 p-3 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {netLabel(out.error, lang)}
          </div>
        )}
      </div>
      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-[13px] font-extrabold">{t('result')}</div>
          {copyText && (
            <button type="button" onClick={() => copy(copyText)} className="jk-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px]">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? t('copied') : t('copy')}
            </button>
          )}
        </div>
        {out?.rows && out.rows.length > 0 && (
          <dl className="divide-y divide-[var(--edge)] overflow-hidden rounded-[10px] border border-[var(--edge)]">
            {out.rows.map(([k, v], i) => (
              <div key={i} className="grid grid-cols-1 gap-0.5 sm:grid-cols-[180px_1fr] sm:gap-3 bg-[var(--paper)] px-3.5 py-2.5">
                <dt className="text-[12px] font-bold text-[var(--ink-3)]">{netLabel(k, lang)}</dt>
                <dd className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] font-mono text-[12.5px]">{netLabel(v, lang)}</dd>
              </div>
            ))}
          </dl>
        )}
        {out?.table && (
          <div tabIndex={0} role="region" aria-label={t('result')} className="max-h-[560px] overflow-auto rounded-[10px] border border-[var(--edge)] bg-[var(--paper)]">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr>{out.table[0].map((h) => <th key={h} scope="col" className="sticky top-0 border-b border-[var(--edge)] bg-[var(--paper)] px-3 py-2 text-[12px] font-bold text-[var(--ink-2)]">{netLabel(h, lang)}</th>)}</tr>
              </thead>
              <tbody>
                {out.table.slice(1).map((r, i) => (
                  <tr key={i} className="border-b border-[var(--edge)] last:border-0">
                    {r.map((c, j) => <td key={j} className={`px-3 py-1.5 align-top ${j === 0 ? 'whitespace-nowrap font-mono font-bold' : '[overflow-wrap:anywhere]'}`}>{netLabel(c, lang)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {out?.text && (
          <pre tabIndex={0} className="max-h-[420px] overflow-auto rounded-[10px] border border-[var(--edge)] bg-[var(--paper)] p-3.5 font-mono text-[12.5px] whitespace-pre-wrap [overflow-wrap:anywhere]">{out.text}</pre>
        )}
        {!out && <p className="text-[12.5px] text-[var(--ink-3)]">{t(spec.network ? 'networkRunHint' : 'resultsAppearHere')}</p>}
      </div>
    </div>
  );
}
