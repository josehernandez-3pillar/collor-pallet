# Story 1.0 Review — Root tooling seed

**Story**: 1.0 Root tooling seed  
**BUILDID**: NO-CYCLE | **Epic**: 1 | **Date**: 2026-07-16  
**Status**: DONE — all ACs met; DoD gates passed

---

## Summary

Seeded the single-package greenfield root with `package.json` (scripts + React peerDeps), TypeScript/Vite/Vitest/tsup/ESLint/Prettier configs, README stub, and gitignore extensions. `npm install` produced `package-lock.json`. `npm run lint` exits 0 with no `src/` yet (lints existing root `.ts` configs). No ColorPalette UI or domain code.

---

## DoD Evidence

### Build Gate 1 — Spec Echo (AC + Steps with file:line proof)

| # | Spec item | Status | Proof (file:line) |
|---|-----------|--------|-------------------|
| AC-1 | `package.json` scripts `dev`, `test`, `build`, `lint` | ✅ | `package.json:8-12` |
| AC-2 | `react` / `react-dom` peerDependencies `^18` (not runtime deps) | ✅ | `package.json:14-17`; React also in `devDependencies` at `package.json:31-32` |
| AC-3 | `tsconfig.json` `strict` + `.ts`/`.tsx` (`jsx: react-jsx`, include src/demo) | ✅ | `tsconfig.json:7-8`, `tsconfig.json:19` |
| AC-4 | `vite.config.ts` Vitest `test` block + demo root `demo/` | ✅ | `vite.config.ts:8`, `vite.config.ts:14-17` |
| AC-5 | `tsup.config.ts` ESM+CJS, dts, entry `src/index.ts` | ✅ | `tsup.config.ts:4-6`, `tsup.config.ts:10` |
| AC-6 | `.eslintrc.cjs` + `.prettierrc`; lint runnable | ✅ | `.eslintrc.cjs:2`, `.eslintrc.cjs:9`; `.prettierrc:2-3`; lint output below |
| AC-7 | `.gitignore` has `node_modules/`, `dist/`, `coverage/`, `.env*`, `docs/plans/.parallel/` | ✅ | `.gitignore:14`, `.gitignore:17-21` (AIRE block preserved) |
| AC-8 | README name + purpose + scaffolding status | ✅ | `README.md:1`, `README.md:3`, `README.md:5` |
| AC-9 | `npm install` completes; `package-lock.json` present | ✅ | Install exit 0; `package-lock.json` created |
| AC-10 | No secrets/credentials in story files | ✅ | Secret-pattern scan clean; no `.env` committed |
| AC-11 | No `src/ui` / domain implementation | ✅ | No `src/` tree created |

| Step | Description | Status | Proof |
|------|-------------|--------|-------|
| 1 | Initialize `package.json` metadata, scripts, peers, devDeps | ✅ | `package.json:1-38` |
| 2 | `tsconfig.json` strict + jsx + include src/demo | ✅ | `tsconfig.json:7-8`, `tsconfig.json:19` |
| 3 | `vite.config.ts` Vitest jsdom + demo root | ✅ | `vite.config.ts:1-18` |
| 4 | `tsup.config.ts` ESM/CJS + dts + external React | ✅ | `tsup.config.ts:1-11` |
| 5 | ESLint + Prettier (single quotes / trailing commas) | ✅ | `.eslintrc.cjs`; `.prettierrc:2-3` |
| 6 | Extend `.gitignore` outside AIRE block | ✅ | `.gitignore:16-21` |
| 7 | README stub (vision + Scaffolding status + 1.1 note) | ✅ | `README.md:1-17` |
| 8 | `npm install` → lockfile; no credential files | ✅ | Terminal evidence below |
| 9 | Smoke `npm run lint` | ✅ | Exit 0 below |

**OUT checks**: No ColorPalette UI, no react-colorful, no npm publish, no backend, no Storybook, no `SPEC/` edits — confirmed.

### Test / coverage

- Production unit tests: **N/A** (config-only seed per story).
- `tests_passed`: 0 / `tests_total`: 0
- `coverage_pct`: **N/A** (documented; no application source to cover)

### Manual verification checklist

```text
1) npm install
   → exit 0; added 445 packages; package-lock.json written

2) test -f package.json && test -f tsconfig.json && test -f vite.config.ts
   → OK package.json / tsconfig.json / vite.config.ts

3) test -f tsup.config.ts && test -f .eslintrc.cjs && test -f .prettierrc
   → OK tsup.config.ts / .eslintrc.cjs / .prettierrc

4) grep -n "docs/plans/.parallel" .gitignore
   → 14:docs/plans/.parallel/

5) npm run lint
   → exit 0 (see below)
```

### Lint output

```text
> color-palette-component@0.1.0 lint
> eslint . --ext .ts,.tsx

(exit 0 — no findings)
```

`lint_clean`: **true**

### Install output (abridged)

```text
added 445 packages, and audited 446 packages in 1m
(exit 0)
```

Note: environment is Node `v18.17.1`; npm emitted `EBADENGINE` warnings for some `@typescript-eslint/*` packages that prefer `^18.18.0`. Lint still completed successfully.

### peerDependencies snippet

```json
"peerDependencies": {
  "react": "^18.0.0",
  "react-dom": "^18.0.0"
}
```

### Files created / changed

| File | Action |
|------|--------|
| `package.json` | created |
| `package-lock.json` | created via `npm install` |
| `tsconfig.json` | created |
| `tsup.config.ts` | created |
| `vite.config.ts` | created |
| `.eslintrc.cjs` | created |
| `.prettierrc` | created |
| `.gitignore` | updated (appended project ignores; AIRE block untouched) |
| `README.md` | created |

### Security / quality notes

- Zero secrets in configs (codeguard hardcoded-credentials: applied — no passwords/API keys/tokens in any story file).
- React kept as peerDependency so it is not bundled into the library (patterns §1.5).
- `build` / `test` / `dev` require sources from story 1.1+ (documented in README); `lint` succeeds now.

---

## Gate result

| Gate | Result |
|------|--------|
| AC covered | **11 / 11** |
| DoD gates | **passed** |
| Lint clean | **true** |
| Coverage | **N/A** (config-only) |
