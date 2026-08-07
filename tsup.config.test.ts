import { describe, it, expect } from 'vitest';
import type { Options } from 'tsup';
import config from './tsup.config';

function resolveOptions(value: typeof config): Options {
  const resolved = Array.isArray(value) ? value[0] : value;
  if (resolved == null || typeof resolved !== 'object') {
    throw new Error('Expected tsup defineConfig to return an options object');
  }
  return resolved as Options;
}

const options = resolveOptions(config);

describe('tsup library build config', () => {
  it('uses src/index.ts as the sole library entry', () => {
    expect(options.entry).toEqual(['src/index.ts']);
  });

  it('emits declaration files and cleans dist before build', () => {
    expect(options.dts).toBe(true);
    expect(options.clean).toBe(true);
  });

  it('builds both ESM and CJS formats', () => {
    expect(options.format).toEqual(expect.arrayContaining(['esm', 'cjs']));
    expect(options.format).toHaveLength(2);
  });

  it('externalizes only React peers (not react-colorful)', () => {
    expect(options.external).toEqual([
      'react',
      'react-dom',
      'react/jsx-runtime',
    ]);
    expect(options.external).not.toContain('react-colorful');
  });

  it('aligns JS output names with index.js (esm) and index.cjs (cjs)', () => {
    expect(typeof options.outExtension).toBe('function');
    const outExtension = options.outExtension!;

    expect(outExtension({ format: 'esm', options: options as never })).toEqual({
      js: '.js',
    });
    expect(outExtension({ format: 'cjs', options: options as never })).toEqual({
      js: '.cjs',
    });
  });

  it('keeps dts entry name as index.d.ts via entry basename', () => {
    const entry = Array.isArray(options.entry) ? options.entry[0] : options.entry;
    expect(entry).toBe('src/index.ts');
    expect(options.dts).toBe(true);
  });
});
