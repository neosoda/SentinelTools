// Évaluateur d'expressions mathématiques sans eval()/Function() : descente récursive.
// Grammaire : expr = term (('+'|'-') term)* ; term = unary (('*'|'/'|'%') unary)* ;
// unary = ('-'|'+') unary | power ; power = atom ('^' unary)? ; atom = nombre | const | fonction '(' args ')' | '(' expr ')'

const CONSTS: Record<string, number> = { pi: Math.PI, 'π': Math.PI, e: Math.E, tau: 2 * Math.PI };
const FUNCS: Record<string, (...a: number[]) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10, log10: Math.log10, log2: Math.log2,
  round: Math.round, floor: Math.floor, ceil: Math.ceil, pow: Math.pow, min: Math.min, max: Math.max,
};

export class MathSyntaxError extends Error {}

export function evalMath(src: string): number {
  const s = src.replace(/\s+/g, '').replace(/\*\*/g, '^');
  let i = 0;
  const peek = () => s[i];
  const fail = (m: string): never => { throw new MathSyntaxError(m); };

  function expr(): number {
    let v = term();
    while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? v + r : v - r; }
    return v;
  }
  function term(): number {
    let v = unary();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = s[i++]; const r = unary();
      v = op === '*' ? v * r : op === '/' ? v / r : v % r;
    }
    return v;
  }
  function unary(): number {
    if (peek() === '-') { i++; return -unary(); }
    if (peek() === '+') { i++; return unary(); }
    return power();
  }
  function power(): number {
    const base = atom();
    if (peek() === '^') { i++; return Math.pow(base, unary()); }
    return base;
  }
  function atom(): number {
    const c = peek();
    if (c === undefined) return fail('Unexpected end of expression');
    if (c === '(') { i++; const v = expr(); if (s[i++] !== ')') fail('Missing )'); return v; }
    const num = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i);
    if (num) { i += num[0].length; return parseFloat(num[0]); }
    const id = s.slice(i).match(/^[a-zπ][a-z0-9]*/i);
    if (id) {
      const name = id[0].toLowerCase(); i += id[0].length;
      if (peek() === '(') {
        const fn = Object.hasOwn(FUNCS, name) ? FUNCS[name] : undefined;
        if (!fn) return fail(`Unknown function: ${name}`);
        i++;
        const args: number[] = [];
        if (peek() !== ')') { args.push(expr()); while (peek() === ',') { i++; args.push(expr()); } }
        if (s[i++] !== ')') fail('Missing )');
        return fn(...args);
      }
      if (Object.hasOwn(CONSTS, name)) return CONSTS[name];
      return fail(`Unknown name: ${name}`);
    }
    return fail(`Unexpected "${c}"`);
  }

  if (!s) fail('Empty expression');
  const v = expr();
  if (i < s.length) fail(`Unexpected "${s[i]}"`);
  return v;
}

/** Résultat formaté pour affichage (12 chiffres significatifs). */
export function formatMath(src: string): string {
  try {
    const v = evalMath(src);
    if (Number.isNaN(v)) return 'NaN';
    if (!Number.isFinite(v)) return v > 0 ? '∞' : '-∞';
    return String(Number(v.toPrecision(12)));
  } catch (e) {
    return e instanceof MathSyntaxError ? `Error: ${e.message}` : 'Error';
  }
}
