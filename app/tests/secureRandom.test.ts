import { describe, it, expect, vi, afterEach } from 'vitest';
import { secureRandomIndices } from '../src/lib/secureRandom';

describe('secure random sampling', () => {
  afterEach(() => vi.restoreAllMocks());
  it('rejects the incomplete modulo bucket rather than biasing digits', () => {
    const random = vi.spyOn(crypto, 'getRandomValues')
      .mockImplementationOnce((array) => { (array as Uint16Array).set([65535, 7]); return array; })
      .mockImplementationOnce((array) => { (array as Uint16Array).set([8, 9]); return array; });
    expect(secureRandomIndices(2, 10)).toEqual([7, 8]);
    expect(random).toHaveBeenCalledTimes(2);
  });
  it('returns the requested count and valid indices', () => {
    const values = secureRandomIndices(64, 80);
    expect(values).toHaveLength(64);
    expect(values.every((v) => Number.isInteger(v) && v >= 0 && v < 80)).toBe(true);
    expect(secureRandomIndices(0, 10)).toEqual([]);
    expect(() => secureRandomIndices(1, 0)).toThrow(RangeError);
  });
});
