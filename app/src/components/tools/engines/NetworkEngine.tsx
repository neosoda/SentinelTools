'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Check, Dices, Play } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import * as N from '@/lib/network';
import { useLang } from '@/lib/LangContext';

type Val = Record<string, string>;
type Row = [string, string];
interface Out { rows?: Row[]; text?: string; error?: string }
interface Field {
  id: string;
  label: string;
  def?: string;
  ph?: string;
  type?: 'text' | 'number' | 'textarea' | 'select';
  options?: string[];
}
interface Spec {
  fields: Field[];
  run: (v: Val) => Out | Promise<Out>;
  textAreaRows?: number;
}

const err = (m: string): Out => ({ error: m });

export const SPECS: Record<string, Spec> = {
  'ipv4-subnet-calculator': {
    fields: [{ id: 'cidr', label: 'CIDR block', def: '192.168.1.0/24', ph: '10.0.0.0/8' }],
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
  'supernet-calculator': {
    fields: [{ id: 'list', label: 'CIDR blocks (one per line)', type: 'textarea', def: '192.168.0.0/24\n192.168.1.0/24\n192.168.2.0/24\n192.168.3.0/24' }],
    run: (v) => {
      const cidrs = v.list.split('\n').map((s) => s.trim()).filter(Boolean);
      const ranges: [number, number][] = [];
      for (const c of cidrs) {
        const p = N.parseCidr(c);
        if (!p) return err(`Invalid CIDR: ${c}`);
        ranges.push(N.cidrToRange(p.ip, p.prefix));
      }
      const merged = N.normalizeRanges(ranges);
      return { text: merged.flatMap(([s, e]) => N.rangeToCidrs(s, e)).join('\n'), rows: [['Blocks in', String(cidrs.length)], ['Merged ranges', String(merged.length)]] };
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
  'cidr-summarize': {
    fields: [{ id: 'cidr', label: 'CIDR', def: '172.16.0.0/12' }],
    run: (v) => {
      const i = N.cidrInfo(v.cidr);
      if (!i) return err('Invalid CIDR');
      return { text: `${i.cidrNotation}  network ${i.network}  broadcast ${i.broadcast}  hosts ${i.firstHost} - ${i.lastHost}  mask ${i.netmask}  wildcard ${i.wildcard}  usable ${i.usableHosts}` };
    },
  },
  'cidr-compare': {
    fields: [{ id: 'a', label: 'CIDR A', def: '10.0.0.0/8' }, { id: 'b', label: 'CIDR B', def: '10.1.0.0/16' }],
    run: (v) => {
      const pa = N.parseCidr(v.a), pb = N.parseCidr(v.b);
      if (!pa || !pb) return err('Invalid CIDR');
      const ra = N.cidrToRange(pa.ip, pa.prefix), rb = N.cidrToRange(pb.ip, pb.prefix);
      const sa = ra[1] - ra[0] + 1, sb = rb[1] - rb[0] + 1;
      let rel = 'disjoint';
      if (N.rangeContains(ra, rb)) rel = 'A contains B';
      else if (N.rangeContains(rb, ra)) rel = 'B contains A';
      else if (N.rangesIntersect([ra], [rb]).length) rel = 'partially overlapping';
      return { rows: [['A size', String(sa)], ['B size', String(sb)], ['Larger', sa > sb ? 'A' : sa < sb ? 'B' : 'equal'], ['Relationship', rel]] };
    },
  },
  'cidr-contains': {
    fields: [{ id: 'a', label: 'CIDR', def: '192.168.0.0/16' }, { id: 'b', label: 'IP or CIDR to test', def: '192.168.5.10' }],
    run: (v) => {
      const pa = N.parseCidr(v.a);
      if (!pa) return err('Invalid CIDR');
      const ra = N.cidrToRange(pa.ip, pa.prefix);
      const pb = N.parseCidr(v.b);
      let inside: boolean, label: string;
      if (pb) {
        const rb = N.cidrToRange(pb.ip, pb.prefix);
        inside = N.rangeContains(ra, rb); label = v.b;
      } else {
        const ip = N.parseIPv4(v.b);
        if (ip === null) return err('Second value must be an IP or CIDR');
        inside = ip >= ra[0] && ip <= ra[1]; label = N.intToIPv4(ip);
      }
      return { rows: [['Container', `${N.intToIPv4(ra[0])}/${pa.prefix}`], ['Value', label], ['Contained', inside ? 'YES' : 'NO']] };
    },
  },
  'cidr-overlap': {
    fields: [{ id: 'a', label: 'CIDR A', def: '10.0.0.0/24' }, { id: 'b', label: 'CIDR B', def: '10.0.0.128/25' }],
    run: (v) => {
      const pa = N.parseCidr(v.a), pb = N.parseCidr(v.b);
      if (!pa || !pb) return err('Invalid CIDR');
      const inter = N.rangesIntersect([N.cidrToRange(pa.ip, pa.prefix)], [N.cidrToRange(pb.ip, pb.prefix)]);
      if (!inter.length) return { rows: [['Overlap', 'none']] };
      const [s, e] = inter[0];
      return { rows: [['Overlap', 'YES'], ['Shared range', `${N.intToIPv4(s)} - ${N.intToIPv4(e)}`], ['Shared addresses', String(e - s + 1)], ['Shared CIDRs', N.rangeToCidrs(s, e).join(', ')]] };
    },
  },
  'cidr-diff': {
    fields: [{ id: 'a', label: 'From (CIDR list, one per line)', type: 'textarea', def: '10.0.0.0/24' }, { id: 'b', label: 'Subtract (CIDR list, one per line)', type: 'textarea', def: '10.0.0.128/25' }],
    run: (v) => {
      const toRanges = (s: string) => {
        const out: [number, number][] = [];
        for (const line of s.split('\n').map((x) => x.trim()).filter(Boolean)) {
          const p = N.parseCidr(line);
          if (!p) return null;
          out.push(N.cidrToRange(p.ip, p.prefix));
        }
        return out;
      };
      const A = toRanges(v.a), B = toRanges(v.b);
      if (!A || !B) return err('Invalid CIDR in list');
      const d = N.rangesDiff(A, B);
      return { text: d.flatMap(([s, e]) => N.rangeToCidrs(s, e)).join('\n') || '(empty)', rows: [['Resulting blocks', String(d.length)]] };
    },
  },
  'cidr-union': {
    fields: [{ id: 'list', label: 'CIDR list (one per line)', type: 'textarea', def: '192.168.0.0/25\n192.168.0.128/25\n10.0.0.0/8' }],
    run: (v) => {
      const ranges: [number, number][] = [];
      for (const line of v.list.split('\n').map((x) => x.trim()).filter(Boolean)) {
        const p = N.parseCidr(line);
        if (!p) return err(`Invalid CIDR: ${line}`);
        ranges.push(N.cidrToRange(p.ip, p.prefix));
      }
      const u = N.rangesUnion([], ranges);
      return { text: u.flatMap(([s, e]) => N.rangeToCidrs(s, e)).join('\n'), rows: [['Input blocks', String(ranges.length)], ['Minimal covering CIDRs', String(u.flatMap(([s, e]) => N.rangeToCidrs(s, e)).length)]] };
    },
  },
  'cidr-gaps': {
    fields: [{ id: 'list', label: 'CIDR list (one per line)', type: 'textarea', def: '10.0.0.0/24\n10.0.2.0/24\n10.0.4.0/24' }],
    run: (v) => {
      const ranges: [number, number][] = [];
      for (const line of v.list.split('\n').map((x) => x.trim()).filter(Boolean)) {
        const p = N.parseCidr(line);
        if (!p) return err(`Invalid CIDR: ${line}`);
        ranges.push(N.cidrToRange(p.ip, p.prefix));
      }
      const g = N.rangesGaps(ranges);
      return { text: g.map(([s, e]) => `${N.intToIPv4(s)} - ${N.intToIPv4(e)}  (${N.rangeToCidrs(s, e).join(', ')})`).join('\n') || '(no gaps)', rows: [['Gaps found', String(g.length)]] };
    },
  },
  'cidr-allocator': {
    fields: [
      { id: 'pool', label: 'Pool CIDR', def: '10.10.0.0/22' },
      { id: 'prefix', label: 'Subnet prefix to allocate', type: 'number', def: '26' },
      { id: 'count', label: 'How many', type: 'number', def: '4' },
    ],
    run: (v) => {
      const p = N.parseCidr(v.pool);
      const prefix = parseInt(v.prefix, 10);
      const count = Math.min(256, parseInt(v.count, 10) || 1);
      if (!p || !(prefix > p.prefix && prefix <= 32) || !(count >= 1)) return err('Check pool, prefix (must be larger than pool prefix) and count');
      const split = N.splitCidr(v.pool, count);
      if (!split) return err('Cannot split into that many subnets');
      return { text: split.map((c, i) => `#${i + 1}  ${c}  (${N.cidrInfo(c)?.usableHosts} usable)`).join('\n') };
    },
  },
  'cidr-next-available': {
    fields: [
      { id: 'cidr', label: 'CIDR', def: '192.168.1.0/24' },
      { id: 'used', label: 'Used addresses (comma/space separated)', type: 'textarea', def: '192.168.1.1, 192.168.1.2' },
    ],
    run: (v) => {
      const p = N.parseCidr(v.cidr);
      if (!p) return err('Invalid CIDR');
      const [s, e] = N.cidrToRange(p.ip, p.prefix);
      const used = new Set(v.used.split(/[,\s]+/).filter(Boolean).map((x) => N.parseIPv4(x)).filter((x): x is number => x !== null));
      for (let i = s + 1; i < e; i++) if (!used.has(i >>> 0)) return { rows: [['Next available', N.intToIPv4(i >>> 0)]] };
      return err('No free address in range');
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
  'ip-range-to-cidrs': {
    fields: [{ id: 'start', label: 'Start IP', def: '192.168.0.0' }, { id: 'end', label: 'End IP', def: '192.168.3.255' }],
    run: (v) => {
      const s = N.parseIPv4(v.start), e = N.parseIPv4(v.end);
      if (s === null || e === null || s > e) return err('Invalid range');
      const cidrs = N.rangeToCidrs(s, e);
      return { text: cidrs.join('\n'), rows: [['CIDR blocks', String(cidrs.length)], ['Addresses covered', String(e - s + 1)]] };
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
  'eui64-from-mac': {
    fields: [{ id: 'mac', label: 'MAC address', def: '00:1A:2B:3C:4D:5E' }],
    run: (v) => {
      const e = N.macToEUI64(v.mac);
      return e ? { rows: [['EUI-64', e], ['Link-local IPv6', `fe80::${e.replace(/(..)(?=.)/g, '$1:')}`]] } : err('Invalid MAC address');
    },
  },
  'ipv6-link-local': {
    fields: [{ id: 'mac', label: 'MAC address', def: '00:1A:2B:3C:4D:5E' }],
    run: (v) => {
      const ll = N.eui64ToLinkLocal(v.mac);
      return ll ? { rows: [['Link-local address', ll]] } : err('Invalid MAC address');
    },
  },
  'solicited-node': {
    fields: [{ id: 'ip', label: 'IPv6 address', def: '2001:db8::1234:5678' }],
    run: (v) => {
      const x = N.parseIPv6(v.ip);
      if (x === null) return err('Invalid IPv6');
      const low24 = x & 0xffffffn;
      const sn = `ff02::1:ff${((low24 >> 16n) & 0xffn).toString(16).padStart(2, '0')}:${low24.toString(16).padStart(6, '0')}`;
      return { rows: [['Solicited-node multicast', sn]] };
    },
  },
  'nat64-address': {
    fields: [{ id: 'ip', label: 'IPv4 address', def: '203.0.113.7' }, { id: 'prefix', label: 'NAT64 prefix', def: '64:ff9b::/96' }],
    run: (v) => {
      const r = N.ipv4ToNat64(v.ip, v.prefix);
      return r ? { rows: [['NAT64 IPv6', r]] } : err('Invalid input');
    },
  },
  'teredo-info': {
    fields: [{ id: 'ip', label: 'Teredo IPv6 address', def: '2001:0000:4136:e378:8000:63bf:3f57:fdfc' }],
    run: (v) => {
      const x = N.parseIPv6(v.ip);
      if (x === null) return err('Invalid IPv6');
      const hex = N.ipv6ToExpanded(x);
      const g = hex.split(':').map((h) => parseInt(h, 16));
      const isTeredo = g[0] === 0x2001 && g[1] === 0x0000;
      const not16 = (w: number) => 0xffff ^ w;
      const serverV4 = `${(not16(g[2]) >> 8) & 255}.${not16(g[2]) & 255}.${(not16(g[3]) >> 8) & 255}.${not16(g[3]) & 255}`;
      const clientV4 = `${(not16(g[5]) >> 8) & 255}.${not16(g[5]) & 255}.${(not16(g[6]) >> 8) & 255}.${not16(g[6]) & 255}`;
      return { rows: [
        ['Teredo prefix 2001:0000::/32', isTeredo ? 'YES' : 'NO'],
        ['Server IPv4 (deobfuscated)', serverV4],
        ['Client IPv4 (deobfuscated)', clientV4],
        ['Client port (deobfuscated)', String(not16(g[4]))],
      ] };
    },
  },
  'ula-generator': {
    fields: [],
    run: () => ({ rows: [['ULA (fd00::/8)', N.generateULA()]] }),
  },
  'random-ip': {
    fields: [{ id: 'v', label: 'Version', type: 'select', options: ['ipv4', 'ipv6'], def: 'ipv4' }],
    run: (v) => ({ rows: [['Random ' + v.v.toUpperCase(), v.v === 'ipv6' ? N.randomIPv6() : N.randomIPv4()] ] }),
  },
  'ip-enumerate': {
    fields: [{ id: 'start', label: 'Start', def: '192.168.1.1' }, { id: 'end', label: 'End', def: '192.168.1.20' }, { id: 'limit', label: 'Max (cap)', type: 'number', def: '100' }],
    run: (v) => {
      const out = N.enumerateRange(v.start, v.end, Math.min(10000, parseInt(v.limit, 10) || 100));
      if (!out) return err('Invalid range');
      return { text: out.join('\n'), rows: [['Listed', `${out.length} addresses`]] };
    },
  },
  'nth-ip': {
    fields: [{ id: 'start', label: 'Base IP', def: '10.0.0.1' }, { id: 'n', label: 'N steps', type: 'number', def: '100' }],
    run: (v) => {
      const r = N.nthIp(v.start, parseInt(v.n, 10));
      return r ? { rows: [['Result', r]] } : err('Invalid input');
    },
  },
  'ip-distance': {
    fields: [{ id: 'a', label: 'IP A', def: '10.0.0.1' }, { id: 'b', label: 'IP B', def: '10.0.3.1' }],
    run: (v) => {
      const d = N.ipDistance(v.a, v.b);
      return d === null ? err('Invalid IPs') : { rows: [['Distance', String(d)], ['Direction', N.parseIPv4(v.a)! <= N.parseIPv4(v.b)! ? 'A ≤ B' : 'A > B']] };
    },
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
  'ip-regex': {
    fields: [{ id: 'kind', label: 'What to match', type: 'select', options: ['ipv4', 'ipv4-cidr'], def: 'ipv4' }],
    run: (v) => {
      const re = v.kind === 'ipv4' ? N.ipv4Regex() : `${N.ipv4Regex().slice(1, -1)}\\/(3[0-2]|[12]?\\d)`;
      return { text: re, rows: [['Regex', re], ['Test in JS', `new RegExp("${re}").test("192.168.1.1")`]] };
    },
  },
  'ip-representations': {
    fields: [{ id: 'ip', label: 'IPv4 address', def: '192.168.1.1' }],
    run: (v) => {
      const r = N.ipRepresentations(v.ip);
      return r ? { rows: r.map((x) => [x.label, x.value] as Row) } : err('Invalid IPv4');
    },
  },
  'mac-formats': {
    fields: [{ id: 'mac', label: 'MAC address', def: '00:1A:2B:3C:4D:5E' }],
    run: (v) => {
      const r = N.macFormats(v.mac);
      return r ? { rows: r.map((x) => [x.label, x.value] as Row) } : err('Invalid MAC address');
    },
  },
  'dns-record-generator': {
    fields: [
      { id: 'kind', label: 'Record type', type: 'select', options: ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SRV', 'CAA', 'PTR', 'NAPTR', 'SPF', 'RP', 'SSHFP', 'TLSA', 'LOC', 'SVCB', 'HTTPS', 'DS'], def: 'A' },
      { id: 'name', label: 'Owner name', def: 'www.example.com' },
      { id: 'ttl', label: 'TTL', def: '3600' },
      { id: 'value', label: 'Value / target', def: '203.0.113.10', ph: 'depends on record type' },
      { id: 'priority', label: 'Priority (MX/SRV/CAA flags/SVCB)', def: '10' },
      { id: 'extra', label: 'Extra (port for SRV, service/proto, tag for CAA…)', def: '', ph: 'optional' },
    ],
    run: (v) => {
      const params: Record<string, string> = { name: v.name, ttl: v.ttl, value: v.value, priority: v.priority };
      if (v.kind === 'SRV') { const [service, proto] = v.extra.split(/[,/\s]+/); params.service = service ?? 'sip'; params.proto = proto ?? 'tcp'; params.port = v.priority; params.target = v.value; }
      if (v.kind === 'CAA') { params.flags = v.priority; params.tag = v.extra || 'issue'; }
      if (v.kind === 'SVCB' || v.kind === 'HTTPS') { params.params = v.extra; params.target = v.value; }
      if (v.kind === 'DS') { params.keytag = v.priority; params.digest = v.value; }
      const r = N.buildDnsRecord(v.kind, params);
      return r ? { text: r } : err('Could not build record — check fields for ' + v.kind);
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
  'dkim-keygen': {
    fields: [
      { id: 'selector', label: 'Selector', def: 's1' },
      { id: 'domain', label: 'Domain', def: 'example.com' },
      { id: 'bits', label: 'Key size', type: 'select', options: ['1024', '2048'], def: '2048' },
    ],
    run: async (v) => {
      try {
        const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: parseInt(v.bits, 10), publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
        const spki = await crypto.subtle.exportKey('spki', kp.publicKey);
        const b64 = btoa(String.fromCharCode(...new Uint8Array(spki))).replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
        return { text: `${v.selector}._domainkey.${v.domain} 3600 IN TXT "v=DKIM1; k=rsa; p=${b64}"\n\nPrivate key stays in this browser session only — export it now if you need it.` };
      } catch { return err('WebCrypto unavailable'); }
    },
  },
  'dnssec-ds': {
    fields: [
      { id: 'name', label: 'Owner name', def: 'example.com' },
      { id: 'dnskey', label: 'DNSKEY rdata (flags proto alg key…)', type: 'textarea', def: '256 3 8 AwEAAcNEU67LJI5GEgF9QLNqNSUwQci7wGHX8eC6i9xMG8cQP1WOZZYY...' },
      { id: 'dt', label: 'Digest type', type: 'select', options: ['2 (SHA-256)', '4 (SHA-384)'], def: '2 (SHA-256)' },
    ],
    run: async (v) => {
      const dt = v.dt.startsWith('4') ? 4 : 2;
      const tag = N.dnskeyTag(v.dnskey);
      const digest = await N.dsDigest(v.name + ' ' + v.dnskey, dt as 2 | 4);
      if (!digest) return err('Could not compute digest');
      return { text: `${v.name} 3600 IN DS ${tag} 8 ${dt} ${digest}` };
    },
  },
  'dnssec-nsec3': {
    fields: [
      { id: 'name', label: 'Name to hash', def: 'www.example.com' },
      { id: 'salt', label: 'Salt (hex, or -)', def: '-' },
      { id: 'iters', label: 'Iterations', type: 'number', def: '0' },
    ],
    run: async (v) => {
      const h = await N.nsec3Hash(v.name, v.salt, parseInt(v.iters, 10) || 0);
      return h ? { rows: [['NSEC3 hash (base32)', h + '.'], ['Algorithm', '1 (SHA-1)'], ['Iterations', v.iters], ['Salt', v.salt || '(none)']] } : err('Hash failed');
    },
  },
  'dnssec-dnskey-tag': {
    fields: [{ id: 'dnskey', label: 'DNSKEY rdata', type: 'textarea', def: '256 3 8 AwEAAcNEU67LJI5GEgF9QLNqNSUwQci7wGHX8eC6i9xMG8cQP1WOZZYY' }],
    run: (v) => ({ rows: [['Key tag', String(N.dnskeyTag(v.dnskey))]] }),
  },
  'dns-txt-escape': {
    fields: [{ id: 's', label: 'Text', type: 'textarea', def: 'v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAverylongkey...' }],
    run: (v) => {
      const chunks = N.txtEscape(v.s);
      return { text: chunks.join(' '), rows: [['Chunks', String(chunks.length)], ['Max chunk length', '255']] };
    },
  },
  'idn-punycode': {
    fields: [{ id: 'd', label: 'Domain', def: 'münchen.de' }],
    run: (v) => {
      const r = N.punycode(v.d);
      return r ? { rows: [['ACE form', r]] } : err('Invalid domain');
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
  'reverse-zone': {
    fields: [
      { id: 'ip', label: 'IP address', def: '203.0.113.10' },
      { id: 'v', label: 'Version', type: 'select', options: ['ipv4', 'ipv6'], def: 'ipv4' },
    ],
    run: (v) => {
      if (v.v === 'ipv4') {
        const z = N.reverseZoneIPv4(v.ip);
        return z ? { rows: [['Zone', z + '.'], ['PTR name', `${N.parseIPv4(v.ip)! >>> 0 & 255}.${(N.parseIPv4(v.ip)! >>> 8) & 255}.${(N.parseIPv4(v.ip)! >>> 16) & 255}.in-addr.arpa`]] } : err('Invalid IPv4');
      }
      const z = N.reverseZoneIPv6(v.ip);
      return z ? { rows: [['Zone', z + '.'], ['PTR name', z]] } : err('Invalid IPv6');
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
  'dns-edns-size': {
    fields: [],
    run: () => ({ rows: [
      ['IPv4 minimum (RFC 6891)', '512 bytes'], ['IPv6 minimum', '1280 bytes'],
      ['Common safe EDNS0 size', '1232 bytes (avoids fragmentation)'], ['Recommended modern', '1400–1452 bytes'], ['DNSSEC with large keys', '4096 bytes'],
    ] }),
  },
  'dns-zone-stats': {
    fields: [{ id: 'zone', label: 'Zone file content', type: 'textarea', def: 'example.com. 3600 IN SOA ns1.example.com. admin.example.com. 2026010101 7200 3600 1209600 3600\nwww 3600 IN A 203.0.113.10\nmail 3600 IN A 203.0.113.20\n@ 3600 IN MX 10 mail' }],
    run: (v) => {
      const counts: Record<string, number> = {};
      let lines = 0;
      for (const line of v.zone.split('\n')) {
        const t = line.trim();
        if (!t || t.startsWith(';')) continue;
        lines++;
        const m = t.match(/\bIN\s+([A-Z0-9]+)\b/i);
        const type = m ? m[1].toUpperCase() : '(no IN type)';
        counts[type] = (counts[type] ?? 0) + 1;
      }
      return { rows: [['Non-comment lines', String(lines)], ...Object.entries(counts).map(([k, c]) => [k as string, String(c)] as Row)] };
    },
  },
  'dns-zone-diff': {
    fields: [
      { id: 'a', label: 'Zone A', type: 'textarea', def: 'www 3600 IN A 203.0.113.10\nmail 3600 IN A 203.0.113.20' },
      { id: 'b', label: 'Zone B', type: 'textarea', def: 'www 3600 IN A 203.0.113.11\napi 3600 IN A 203.0.113.30' },
    ],
    run: (v) => {
      const norm = (s: string) => new Set(s.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => x.replace(/\s+/g, ' ')));
      const A = norm(v.a), B = norm(v.b);
      const onlyA = [...A].filter((x) => !B.has(x));
      const onlyB = [...B].filter((x) => !A.has(x));
      return { text: [...onlyA.map((x) => `- ${x}`), ...onlyB.map((x) => `+ ${x}`)].join('\n') || '(identical)', rows: [['Only in A', String(onlyA.length)], ['Only in B', String(onlyB.length)]] };
    },
  },
  'dns-zone-linter': {
    fields: [{ id: 'zone', label: 'Zone file content', type: 'textarea', def: 'example.com. 3600 IN SOA ns1.example.com admin.example.com 2026010101 7200 3600 1209600 3600\nwww 3600 IN A 999.1.1.1' }],
    run: (v) => {
      const problems: string[] = [];
      v.zone.split('\n').forEach((line, i) => {
        const t = line.trim();
        if (!t || t.startsWith(';')) return;
        if (/\bIN\s+A\s+(\S+)/i.test(t)) {
          const ip = t.match(/\bIN\s+A\s+(\S+)/i)![1];
          if (!N.isValidIPv4(ip)) problems.push(`line ${i + 1}: invalid A address ${ip}`);
        }
        if (/\bIN\s+AAAA\s+(\S+)/i.test(t)) {
          const ip = t.match(/\bIN\s+AAAA\s+(\S+)/i)![1];
          if (!N.isValidIPv6(ip)) problems.push(`line ${i + 1}: invalid AAAA address ${ip}`);
        }
        if (/\sIN\s+MX\s+\S+\s*$/i.test(t)) problems.push(`line ${i + 1}: MX missing target`);
        if (!/\bIN\b/i.test(t) && !t.startsWith('$')) problems.push(`line ${i + 1}: missing IN class`);
      });
      return { rows: [['Problems', problems.join('\n') || 'none found']] };
    },
  },
  'dhcp-option-encoder': {
    fields: [
      { id: 'opt', label: 'Option number', type: 'number', def: '6' },
      { id: 'kind', label: 'Value type', type: 'select', options: ['ip-list', 'string', 'uint32', 'hex'], def: 'ip-list' },
      { id: 'value', label: 'Value', def: '8.8.8.8, 1.1.1.1', ph: 'per type' },
    ],
    run: (v) => {
      const opt = parseInt(v.opt, 10);
      if (!(opt >= 0 && opt <= 255)) return err('Option 0-255');
      let hex: string | null = null;
      if (v.kind === 'ip-list') hex = N.encodeIPv4List(v.value);
      else if (v.kind === 'string') hex = Array.from(new TextEncoder().encode(v.value)).map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
      else if (v.kind === 'uint32') { const n = parseInt(v.value, 10); if (!Number.isFinite(n) || n < 0 || n > 0xffffffff) return err('uint32 0..4294967295'); hex = n.toString(16).padStart(8, '0').toUpperCase(); }
      else { if (!/^[0-9a-f]+$/i.test(v.value.replace(/\s/g, '')) || v.value.replace(/\s/g, '').length % 2) return err('hex pairs required'); hex = v.value.replace(/\s/g, '').toUpperCase(); }
      if (!hex) return err('Could not encode value');
      const enc = N.dhcpOptionHex(opt, hex);
      return enc ? { rows: [['Option', String(opt)], ['Length', String(hex.length / 2) + ' bytes'], ['Encoded hex', enc]] } : err('Encode failed');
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
  'dhcpv6-duid': {
    fields: [{ id: 'type', label: 'DUID type', type: 'select', options: ['DUID-LLT', 'DUID-LL'], def: 'DUID-LLT' }],
    run: (v) => ({ rows: [[v.type, v.type === 'DUID-LLT' ? N.duidLLT() : N.duidLL()]] }),
  },
  'dhcpv6-iaid': {
    fields: [{ id: 'mac', label: 'MAC address', def: '00:1A:2B:3C:4D:5E' }],
    run: (v) => {
      const r = N.iaidFromMac(v.mac);
      return r ? { rows: [['IAID (hex)', r]] } : err('Invalid MAC');
    },
  },
  'dhcp-snippets': {
    fields: [
      { id: 'subnet', label: 'Subnet', def: '192.168.10.0/24' },
      { id: 'pool', label: 'Pool range', def: '192.168.10.100 - 192.168.10.200' },
    ],
    run: (v) => ({ text: `--- Kea ---\n${N.keaSnippet(v.subnet, v.pool)}\n\n--- ISC dhcpd ---\n${N.iscSnippet(v.subnet, v.pool)}` }),
  },
  'dns-lookup': {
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
    fields: [{ id: 'name', label: 'Domain', def: 'example.com' }, { id: 'type', label: 'Type', type: 'select', options: ['A', 'AAAA', 'MX', 'TXT', 'NS'], def: 'A' }],
    run: async (v) => {
      const res = await N.dohMulti(v.name, v.type);
      return { text: res.map((r) => `${r.resolver}: ${r.error ? 'error ' + r.error : r.answers.join(', ') || '(none)'} (${r.ms} ms)`).join('\n') };
    },
  },
  'dns-reverse-lookup': {
    fields: [{ id: 'ip', label: 'IPv4 address', def: '8.8.8.8' }],
    run: async (v) => {
      const z = N.reverseZoneIPv4(v.ip);
      if (!z) return err('Invalid IPv4');
      const q = await N.dohQuery(z, 'PTR');
      const answers = ((q.data?.Answer as { data?: string }[] | undefined) ?? []).map((a) => a.data ?? '');
      return { rows: [['PTR zone', z], ['PTR record', answers.join(', ') || '(none)'], ['Latency', q.ms + ' ms']] };
    },
  },
  'dns-query-performance': {
    fields: [{ id: 'name', label: 'Domain', def: 'google.com' }],
    run: async (v) => {
      const res = await N.dohMulti(v.name, 'A');
      const rows: Row[] = res.map((r) => [r.resolver, r.error ? 'error' : r.ms + ' ms']);
      const ok = res.filter((r) => !r.error);
      if (ok.length) rows.push(['Average', Math.round(ok.reduce((a, r) => a + r.ms, 0) / ok.length) + ' ms']);
      return { rows };
    },
  },
  'dns-dmarc-check': {
    fields: [{ id: 'domain', label: 'Domain', def: 'google.com' }],
    run: async (v) => {
      const q = await N.dohQuery(`_dmarc.${v.domain}`, 'TXT');
      const answers = ((q.data?.Answer as { data?: string }[] | undefined) ?? []).map((a) => (a.data ?? '').replace(/^"|"$/g, ''));
      const rec = answers.find((a) => a.startsWith('v=DMARC1'));
      return { rows: [['DMARC record', rec || '(none found)']], text: rec || '' };
    },
  },
  'dns-spf-check': {
    fields: [{ id: 'domain', label: 'Domain', def: 'google.com' }],
    run: async (v) => {
      const q = await N.dohQuery(v.domain, 'TXT');
      const answers = ((q.data?.Answer as { data?: string }[] | undefined) ?? []).map((a) => (a.data ?? '').replace(/^"|"$/g, ''));
      const rec = answers.find((a) => a.startsWith('v=spf1'));
      return { rows: [['SPF record', rec || '(none found)']] };
    },
  },
  'dns-caa-check': {
    fields: [{ id: 'domain', label: 'Domain', def: 'google.com' }],
    run: async (v) => {
      const q = await N.dohQuery(v.domain, 'CAA');
      const answers = ((q.data?.Answer as { data?: string }[] | undefined) ?? []).map((a) => a.data ?? '');
      return { text: answers.join('\n') || '(no CAA records)', rows: [['CAA records', String(answers.length)]] };
    },
  },
  'dns-mx-health': {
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
  'dns-dnssec-check': {
    fields: [{ id: 'domain', label: 'Domain', def: 'cloudflare.com' }],
    run: async (v) => {
      const q = await N.dohQuery(v.domain, 'A');
      const ad = (q.data?.AD as boolean | undefined) ?? false;
      const key = await N.dohQuery(v.domain, 'DNSKEY');
      const keys = ((key.data?.Answer as unknown[] | undefined) ?? []).length;
      return { rows: [['AD flag (authentic data)', ad ? 'YES — DNSSEC validated' : 'NO'], ['DNSKEY records', String(keys)], ['Note', 'AD is set by the validating resolver (dns.google)']] };
    },
  },
  'dnsbl-check': {
    fields: [{ id: 'ip', label: 'IPv4 address', def: '127.0.0.2' }, { id: 'zone', label: 'DNSBL zone', def: 'zen.spamhaus.org' }],
    run: async (v) => {
      try {
        const r = await N.dnsblCheck(v.ip, v.zone);
        return { rows: [['Listed on ' + v.zone, r.listed ? 'YES (' + r.answers.join(', ') + ')' : 'NO']] };
      } catch (e) { return err((e as Error).message); }
    },
  },
};

// Slugs historiques du registre « développeur » : mêmes moteurs que leurs équivalents réseau, plus variantes dédiées.
SPECS['subnet-calculator'] = {
  fields: [{ id: 'cidr', label: 'IPv4 CIDR or "IP mask"', def: '192.168.1.42/24', ph: '10.0.0.0/8 or 10.0.0.0 255.0.0.0' }],
  run: (v) => {
    const m = v.cidr.trim().match(/^(\S+)\s+(\d+\.\d+\.\d+\.\d+)$/);
    let input = v.cidr.trim();
    if (m) {
      const mask = N.parseIPv4(m[2]);
      const pre = mask === null ? -1 : N.maskToPrefix(mask);
      if (pre < 0) return err('Invalid subnet mask');
      input = `${m[1]}/${pre}`;
    }
    return SPECS['ipv4-subnet-calculator'].run({ cidr: input });
  },
};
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
SPECS['ip-range-to-cidr'] = SPECS['ip-range-to-cidrs'];
SPECS['ip-converter'] = {
  fields: [{ id: 'ip', label: 'IPv4 address', def: '192.168.1.10' }],
  run: (v) => {
    const reps = N.ipRepresentations(v.ip);
    if (!reps) return err('Enter a valid IPv4 address');
    const mapped = N.ipv4ToIPv6Mapped(v.ip);
    return { rows: [...reps.map((r): Row => [r.label, r.value]), ...(mapped ? [['IPv4-mapped IPv6', mapped] as Row] : [])] };
  },
};
SPECS['ipv6-calculator'] = {
  fields: [{ id: 'ip', label: 'IPv6 address or prefix', def: '2001:db8:0:0:0:0:0:1/64', ph: '2001:db8::/48' }],
  run: (v) => {
    const [addr, pre] = v.ip.trim().split('/');
    const n = N.parseIPv6(addr);
    if (n === null) return err('Enter a valid IPv6 address, e.g. 2001:db8::1 or 2001:db8::/48');
    const rows: Row[] = [['Compressed', N.ipv6ToCompressed(n)], ['Expanded', N.ipv6ToExpanded(n)]];
    if (pre !== undefined) {
      const info = N.ipv6PrefixInfo(v.ip.trim());
      if (!info) return err('Invalid prefix length (0-128)');
      rows.push(['Network', info.network], ['Prefix length', `/${info.prefix}`], ['Range start', info.rangeStart], ['Range end', info.rangeEnd], ['Total addresses', info.total]);
    }
    return { rows };
  },
};

export function NetworkEngine({ tool }: ToolEngineProps) {
  const slug = tool.slug;
  const spec = SPECS[slug];
  const [vals, setVals] = useState<Val>(() => {
    const v: Val = {};
    spec?.fields.forEach((f) => { v[f.id] = f.def ?? (f.type === 'select' ? f.options?.[0] ?? '' : ''); });
    return v;
  });
  const { t } = useLang();
  const [out, setOut] = useState<Out | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!spec) return;
    setBusy(true);
    try {
      const r = await spec.run(vals);
      setOut(r);
    } catch (e) {
      setOut(err((e as Error).message));
    } finally {
      setBusy(false);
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
    if (spec && spec.fields.length <= 4) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(vals), slug]);

  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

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
        {spec.fields.map((f) => (
          <div key={f.id}>
            <label className="mb-1.5 block text-[12px] font-extrabold text-[var(--ink-2)]">{f.label}</label>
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
          {spec.fields.length === 0 && (
            <button type="button" onClick={run} className="jk-btn inline-flex items-center gap-2 px-4 py-2 text-[13px]">
              <Dices className="size-3.5" /> {t('generateNew')}
            </button>
          )}
        </div>
        {out?.error && (
          <div className="rounded-[8px] border border-red-300 bg-red-50 p-3 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {out.error}
          </div>
        )}
      </div>
      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-[13px] font-extrabold">{t('result')}</div>
          {out?.text && (
            <button type="button" onClick={() => copy(out.text!)} className="jk-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px]">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? t('copied') : t('copy')}
            </button>
          )}
        </div>
        {out?.rows && out.rows.length > 0 && (
          <dl className="divide-y divide-[var(--edge)] overflow-hidden rounded-[10px] border border-[var(--edge)]">
            {out.rows.map(([k, v], i) => (
              <div key={i} className="grid grid-cols-1 gap-0.5 sm:grid-cols-[180px_1fr] sm:gap-3 bg-[var(--paper)] px-3.5 py-2.5">
                <dt className="text-[12px] font-bold text-[var(--ink-3)]">{k}</dt>
                <dd className="break-all font-mono text-[12.5px]">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {out?.text && (
          <pre className="max-h-[420px] overflow-auto rounded-[10px] border border-[var(--edge)] bg-[var(--paper)] p-3.5 font-mono text-[12.5px] whitespace-pre-wrap break-all">{out.text}</pre>
        )}
        {!out && <p className="text-[12.5px] text-[var(--ink-3)]">{t('resultsAppearHere')}</p>}
      </div>
    </div>
  );
}
