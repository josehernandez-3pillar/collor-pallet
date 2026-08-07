import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  // React peers only — react-colorful ships as a runtime dependency (bundled).
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  // Align with package.json main/module/types: index.js / index.cjs / index.d.ts
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.js',
    };
  },
});
