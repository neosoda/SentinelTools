import { describe, it, expect } from 'vitest';
import { parseSemver, compareSemver, bumpSemver, formatSemver, semverReport, conventionalCommit, gitignoreFor } from '../src/lib/devtools';

describe('semver', () => {
  it('parse versions valides et refuse les invalides', () => {
    expect(parseSemver('1.4.0-rc.1+build.5')).toEqual({ major: 1, minor: 4, patch: 0, prerelease: ['rc', '1'], build: ['build', '5'] });
    expect(parseSemver('v2.0.0')?.major).toBe(2);
    for (const bad of ['1.2', '01.2.3', '1.2.3-', '1.2.3-01', 'a.b.c', '']) expect(parseSemver(bad), bad).toBeNull();
  });
  it('précédence SemVer §11', () => {
    const order = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0'];
    const shuffled = [...order].reverse().map((s) => parseSemver(s)!);
    expect(shuffled.sort(compareSemver).map(formatSemver)).toEqual(order);
    expect(compareSemver(parseSemver('1.0.0+a')!, parseSemver('1.0.0+b')!)).toBe(0);
  });
  it('bumps', () => {
    const v = parseSemver('1.4.0-rc.1')!;
    expect(formatSemver(bumpSemver(v, 'patch'))).toBe('1.4.0');
    expect(formatSemver(bumpSemver(v, 'minor'))).toBe('1.5.0');
    expect(formatSemver(bumpSemver(v, 'major'))).toBe('2.0.0');
    expect(formatSemver(bumpSemver(v, 'prerelease'))).toBe('1.4.0-rc.2');
    expect(formatSemver(bumpSemver(parseSemver('1.2.3')!, 'prerelease'))).toBe('1.2.4-0');
  });
  it('rapport : entrée invalide signalée, tri multi-lignes', () => {
    const r = semverReport('1.0.0\nnope\n0.9.0');
    expect(r).toContain('✗ Not a valid SemVer');
    expect(r.indexOf('0.9.0\n  ')).toBeLessThan(r.lastIndexOf('1.0.0'));
  });
});

describe('conventional commit', () => {
  it('normalise un en-tête conforme', () => {
    expect(conventionalCommit('Feat(API)!: Add endpoint.')).toBe('feat(API)!: add endpoint');
  });
  it('infère type et scope depuis du texte libre', () => {
    expect(conventionalCommit('fix crash on login in auth')).toMatch(/^fix\(auth\): crash on login/);
    expect(conventionalCommit('update readme')).toMatch(/^docs: update readme/);
  });
  it('détecte BREAKING CHANGE et type non standard', () => {
    expect(conventionalCommit('feat: x\n\nBREAKING CHANGE: removes y')).toMatch(/^feat!: x/);
    expect(conventionalCommit('wip: stuff')).toContain('not in the standard set');
  });
});

describe('gitignore', () => {
  it('combine, dédoublonne via alias et signale les inconnus', () => {
    const g = gitignoreFor('node, js, macos, foo');
    expect(g).toContain('node_modules/');
    expect(g.match(/# node/g)?.length).toBe(1);
    expect(g).toContain('.DS_Store');
    expect(g).toContain('Unknown template(s): foo');
  });
});
