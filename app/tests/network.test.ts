import { describe, it, expect } from 'vitest';
import * as N from '../src/lib/network';

describe('IPv4/CIDR', () => {
  it('parses and formats IPv4', () => {
    expect(N.parseIPv4('192.168.1.1')).toBe(0xc0a80101);
    expect(N.intToIPv4(0xc0a80101)).toBe('192.168.1.1');
    expect(N.parseIPv4('256.1.1.1')).toBeNull();
  });
  it('computes CIDR info', () => {
    const i = N.cidrInfo('10.0.0.0/24')!;
    expect(i.network).toBe('10.0.0.0');
    expect(i.broadcast).toBe('10.0.0.255');
    expect(i.usableHosts).toBe(254);
    expect(i.netmask).toBe('255.255.255.0');
    expect(i.wildcard).toBe('0.0.0.255');
  });
  it('mask <-> prefix', () => {
    expect(N.maskToPrefix(N.prefixToMask(24))).toBe(24);
    expect(N.maskToPrefix(N.parseIPv4('255.0.255.0')!)).toBe(-1);
  });
  it('rangeToCidrs covers exactly', () => {
    const cidrs = N.rangeToCidrs(N.parseIPv4('192.168.0.0')!, N.parseIPv4('192.168.3.255')!);
    expect(cidrs).toEqual(['192.168.0.0/22']);
  });
  it('splitCidr / vlsm', () => {
    expect(N.splitCidr('10.0.0.0/24', 4)).toEqual(['10.0.0.0/26', '10.0.0.64/26', '10.0.0.128/26', '10.0.0.192/26']);
    const v = N.vlsmAllocate('192.168.0.0/24', [50, 20]);
    expect(v![0].cidr).toBe('192.168.0.0/26');
    expect(v![1].cidr).toBe('192.168.0.64/27');
  });
  it('set ops', () => {
    const a = N.cidrToRange(N.parseIPv4('10.0.0.0')!, 24);
    const b = N.cidrToRange(N.parseIPv4('10.0.0.128')!, 25);
    expect(N.rangesIntersect([a], [b]).length).toBe(1);
    expect(N.rangesDiff([a], [b]).map(([s, e]) => N.rangeToCidrs(s, e))).toEqual([['10.0.0.0/25']]);
    expect(N.rangesUnion([], [a, b]).length).toBe(1);
  });
});

describe('IPv6', () => {
  it('parse/expand/compress', () => {
    expect(N.ipv6ToCompressed(N.parseIPv6('2001:0db8:0000:0000:0000:0000:0000:0001')!)).toBe('2001:db8::1');
    expect(N.ipv6ToExpanded(N.parseIPv6('2001:db8::1')!)).toBe('2001:0db8:0000:0000:0000:0000:0000:0001');
    expect(N.parseIPv6('::ffff:192.168.1.1')).not.toBeNull();
    expect(N.parseIPv6('gg::1')).toBeNull();
  });
  it('mapped conversions', () => {
    expect(N.ipv4ToIPv6Mapped('203.0.113.7')).toBe('::ffff:cb00:7107');
    expect(N.ipv6ToIPv4Mapped('::ffff:203.0.113.7')).toBe('203.0.113.7');
    expect(N.ipv4ToNat64('203.0.113.7')).toBe('64:ff9b::cb00:7107');
  });
  it('eui64 / link-local / solicited-node', () => {
    expect(N.macToEUI64('00:1a:2b:3c:4d:5e')).toBe('02:1a:2b:ff:fe:3c:4d:5e');
    expect(N.eui64ToLinkLocal('00:1a:2b:3c:4d:5e')).toBe('fe80::21a:2bff:fe3c:4d5e');
  });
  it('prefix info', () => {
    const p = N.ipv6PrefixInfo('2001:db8::/32')!;
    expect(p.network).toBe('2001:db8::');
    expect(p.rangeEnd).toBe('2001:db8:ffff:ffff:ffff:ffff:ffff:ffff');
  });
});

describe('DNS/DHCP builders', () => {
  it('builds records', () => {
    expect(N.buildDnsRecord('A', { name: 'www.example.com', value: '203.0.113.10' })).toBe('www.example.com 3600 IN A 203.0.113.10');
    expect(N.buildDnsRecord('MX', { name: '@', value: 'mail.example.com', priority: '10' })).toContain('IN MX 10 mail.example.com');
    expect(N.buildDnsRecord('AAAA', { name: 'x', value: '2001:db8::1' })).toContain('IN AAAA 2001:db8::1');
    expect(N.buildDnsRecord('A', { name: 'x', value: 'nope' })).toBeNull();
  });
  it('spf/dmarc', () => {
    expect(N.buildSpf(['a', 'mx', '-all'])).toBe('v=spf1 a mx -all');
    expect(N.buildDmarc('reject', 100, 'd@example.com')).toContain('p=reject');
  });
  it('reverse zones', () => {
    expect(N.reverseZoneIPv4('203.0.113.10')).toBe('10.113.0.203.in-addr.arpa');
    expect(N.reverseZoneIPv6('2001:db8::1')!.endsWith('ip6.arpa')).toBe(true);
  });
  it('txt chunking', () => {
    const chunks = N.txtEscape('x'.repeat(600));
    expect(chunks.length).toBe(3);
    expect(chunks[0].length).toBeLessThanOrEqual(257);
  });
  it('dhcp options', () => {
    expect(N.encodeIPv4List('8.8.8.8, 1.1.1.1')).toBe('08080808 01010101'.replace(/ /g, ''));
    expect(N.dhcpOptionHex(6, '08080808')).toBe('060408080808');
  });
  it('ttl human', () => {
    expect(N.ttlHuman(90061)).toBe('1d 1h 1m 1s');
  });
});

describe('régressions réseau (audit comportemental)', () => {
  it('generateULA produit un préfixe fd00::/8 valide', () => {
    for (let i = 0; i < 20; i++) {
      const u = N.generateULA();
      expect(u).toMatch(/^fd[0-9a-f]{2}:[0-9a-f:]+$/);
      expect(N.parseIPv6(u)).not.toBeNull();
    }
  });
});
