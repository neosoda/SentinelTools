import { describe, it, expect } from 'vitest';
import { evalMath, formatMath, MathSyntaxError } from '../src/lib/safemath';

describe('evalMath', () => {
  it('priorités, puissance associative à droite, unaire', () => {
    expect(evalMath('2+3*4')).toBe(14);
    expect(evalMath('2^3^2')).toBe(512);
    expect(evalMath('-2^2')).toBe(-4);
    expect(evalMath('2**10')).toBe(1024);
    expect(evalMath('(1+2)*(3+4)')).toBe(21);
    expect(evalMath('10%4')).toBe(2);
    expect(evalMath('--3')).toBe(3);
  });
  it('fonctions et constantes', () => {
    expect(evalMath('sqrt(144)*2')).toBe(24);
    expect(evalMath('log10(1000)')).toBe(3);
    expect(evalMath('max(1,5,3)')).toBe(5);
    expect(evalMath('sin(π/2)')).toBeCloseTo(1);
    expect(evalMath('cos(pi)')).toBeCloseTo(-1);
    expect(evalMath('1.5e3')).toBe(1500);
  });
  it('affichage', () => {
    expect(formatMath('sin(3.14159/6) + sqrt(144) * 2')).toBe('24.499999617');
    expect(formatMath('1/0')).toBe('∞');
    expect(formatMath('0/0')).toBe('NaN');
  });
  it('rejette toute entrée non mathématique (pas d\'exécution de code)', () => {
    for (const bad of ['', '2+', '(1', '1)', 'foo(1)', 'alert(1)', '(1).constructor', 'Math.sin(1)', '1;2', 'x', 'constructor(1)', '__proto__', 'toString(1)', '"a"', '`a`', '[]', 'constructor']) {
      expect(() => evalMath(bad), bad).toThrow(MathSyntaxError);
    }
    expect(formatMath('alert(1)')).toMatch(/^Error/);
  });
});
