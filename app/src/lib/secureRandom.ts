/** Uniform Web Crypto sampling, without modulo bias. */
export function secureRandomIndices(count: number, alphabetSize: number): number[] {
  if (!Number.isSafeInteger(count) || count < 0 || count > 65536 ||
      !Number.isSafeInteger(alphabetSize) || alphabetSize < 1 || alphabetSize > 65536) {
    throw new RangeError('Invalid random sample size');
  }
  const limit = 65536 - (65536 % alphabetSize);
  const buffer = new Uint16Array(Math.min(256, Math.max(1, count)));
  const result: number[] = [];
  while (result.length < count) {
    crypto.getRandomValues(buffer);
    for (const value of buffer) {
      if (value < limit) result.push(value % alphabetSize);
      if (result.length === count) break;
    }
  }
  return result;
}
