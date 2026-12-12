import { describe, it, expect } from 'vitest';
import * as S from '../src/lib/simple';

describe('CSV', () => {
  it('parse/detect/toCsv roundtrip', () => {
    const rows = S.parseCsv('a,b\n1,"x,y"\n2,3');
    expect(rows).toEqual([['a', 'b'], ['1', 'x,y'], ['2', '3']]);
    expect(S.detectDelimiter('a;b;c')).toBe(';');
    expect(S.toCsv(rows)).toContain('"x,y"');
  });
  it('transpose', () => {
    expect(S.csvTranspose('a,b\n1,2')).toBe('a,1\nb,2');
  });
  it('toXml / toYaml', () => {
    expect(S.csvToXml('name,age\nAlice,30')).toContain('<name>Alice</name>');
    expect(S.csvToYaml('name,age\nAlice,30')).toContain('name: Alice');
  });
  it('insert/swap/incomplete', () => {
    expect(S.csvInsertColumn('a,b\n1,2', 1, 'n', 'x')).toBe('a,n,b\n1,x,2');
    expect(S.csvSwapColumns('a,b\n1,2', 0, 1)).toBe('b,a\n2,1');
    expect(S.csvIncomplete('a,b\n1,2\n3').rows).toEqual([3]);
  });
});

describe('Text', () => {
  it('palindrome', () => {
    expect(S.isPalindrome('A man, a plan, a canal: Panama')).toBe(true);
    expect(S.isPalindrome('hello')).toBe(false);
    expect(S.makePalindrome('ab')).toBe('abba');
  });
  it('censor / hidden chars', () => {
    expect(S.censorWords('my pw is abc123 ok', 'abc123')).toContain('█');
    expect(S.hiddenChars('a\u200Bb')).toBe('a[ZWSP]b');
  });
  it('substring/wrap/truncate/sum', () => {
    expect(S.extractSubstring('hello world', 6, -1)).toBe('world');
    expect(S.wrapText('aa bb cc', 5)).toBe('aa bb\ncc');
    expect(S.truncateText('hello world', 8)).toBe('hello w…');
    expect(S.sumNumbers('1 2.5 3').sum).toBe(6.5);
  });
});

describe('Time/numbers', () => {
  it('leap year', () => {
    expect(S.isLeapYear(2000)).toBe(true);
    expect(S.isLeapYear(1900)).toBe(false);
    expect(S.isLeapYear(2024)).toBe(true);
  });
  it('hms conversions', () => {
    expect(S.secondsToHms(3661)).toBe('01:01:01');
    expect(S.hmsToSeconds('01:01:01')).toBe(3661);
    expect(S.timeToDecimal('02:30:00')).toBe(2.5);
    expect(S.decimalToTime(2.5)).toBe('02:30:00');
    expect(S.truncateTime('14:37:52', 'minute')).toBe('14:37:00');
  });
  it('arithmetic sequence', () => {
    const r = S.arithmeticSequence(2, 3, 4);
    expect(r.terms).toEqual([2, 5, 8, 11]);
    expect(r.sum).toBe(26);
  });
  it('cron next runs', () => {
    const r = S.cronNextRuns('0 9 * * 1', 3);
    expect(r).not.toBeNull();
    expect(r!.length).toBe(3);
    expect(S.cronNextRuns('bad expr')).toBeNull();
  });
  it('days between', () => {
    expect(S.daysBetween('2026-01-01', '2026-01-11')).toBe(10);
  });
});

describe('csvSwapColumns bornes', () => {
  it('échange deux colonnes et refuse un index hors limites', async () => {
    const { csvSwapColumns } = await import('../src/lib/simple');
    expect(csvSwapColumns('a,b,c\n1,2,3', 0, 2).split('\n')[0]).toBe('c,b,a');
    expect(() => csvSwapColumns('a,b,c\n1,2,3', 0, 9)).toThrow(/out of range/);
  });
});
