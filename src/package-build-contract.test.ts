import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const pkg = JSON.parse(
  readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'),
) as Record<string, unknown>;

const SECRET_KEY_PATTERN =
  /^(.*_)?(api[_-]?key|token|password|secret|credential|auth[_-]?token|private[_-]?key)$/i;
const SECRET_VALUE_PATTERN =
  /(sk-|ghp_|gho_|xox[baprs]-|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9._~+/=-]+)/i;

function collectStringLeaves(
  value: unknown,
  path: string[] = [],
): Array<{ path: string; value: string }> {
  if (typeof value === 'string') {
    return [{ path: path.join('.'), value }];
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value as Record<string, unknown>).flatMap(
      ([key, child]) => collectStringLeaves(child, [...path, key]),
    );
  }
  if (Array.isArray(value)) {
    return value.flatMap((child, index) =>
      collectStringLeaves(child, [...path, String(index)]),
    );
  }
  return [];
}

describe('package build contract', () => {
  it('keeps private true for MVP path-consumable packaging', () => {
    expect(pkg.private).toBe(true);
  });

  it('publishes only dist via files map', () => {
    expect(pkg.files).toEqual(['dist']);
  });

  it('points main/module/types at built dist artifacts', () => {
    expect(pkg.main).toBe('./dist/index.cjs');
    expect(pkg.module).toBe('./dist/index.js');
    expect(pkg.types).toBe('./dist/index.d.ts');
  });

  it('declares types entry via types or exports', () => {
    const exportsMap = pkg.exports as
      | Record<string, Record<string, string>>
      | undefined;
    expect(pkg.types || exportsMap?.['.']?.types).toBeTruthy();
  });

  it('exports map types/import/require are valid relative to dist', () => {
    const exportsMap = pkg.exports as Record<
      string,
      Record<string, string>
    >;
    const root = exportsMap['.'];
    expect(root.types).toBe('./dist/index.d.ts');
    expect(root.import).toBe('./dist/index.js');
    expect(root.require).toBe('./dist/index.cjs');

    for (const path of [root.types, root.import, root.require]) {
      expect(path.startsWith('./dist/')).toBe(true);
    }
  });

  it('lists React and react-dom ^18 in peerDependencies', () => {
    const peers = pkg.peerDependencies as Record<string, string>;
    expect(peers.react).toMatch(/^\^18/);
    expect(peers['react-dom']).toMatch(/^\^18/);
  });

  it('lists react-colorful in dependencies', () => {
    const deps = pkg.dependencies as Record<string, string>;
    expect(deps['react-colorful']).toBeTruthy();
  });

  it('declares sideEffects for tree-shaking when library has no CSS entry', () => {
    expect(pkg.sideEffects).toBe(false);
  });

  it('contains no secrets in package.json metadata', () => {
    const leaves = collectStringLeaves(pkg);
    for (const { path, value } of leaves) {
      const key = path.split('.').pop() ?? path;
      expect(SECRET_KEY_PATTERN.test(key)).toBe(false);
      expect(SECRET_VALUE_PATTERN.test(value)).toBe(false);
    }
  });
});
