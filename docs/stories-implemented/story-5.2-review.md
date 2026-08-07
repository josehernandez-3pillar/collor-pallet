# Story Review: 5.2 Library build export and README

**Story**: Library build export and README  
**Developer**: INTEGRATOR (components a/b/c/d by DEV agents)  
**BUILDID**: NO-CYCLE | **Epic**: 5 | **Date**: 2026-07-20  
**Status**: DONE — all ACs met; DoD gates passed

---

## What Was Implemented

- Task a — `tsup.config.ts`: entry `src/index.ts`, ESM+CJS, `dts: true`, `clean: true`, React peers external only; outExtension → `index.js` / `index.cjs`
- Task b — `package.json`: `main`/`module`/`types`/`exports`/`files` → dist; React peers; `react-colorful` dependency; `private: true`
- Task c — `src/index.ts` public barrel: `ColorPalette`, `ColorPaletteProps`, `SwatchDto`, `generatePalette`, `resolveColorName`, `HarmonyMode`
- Task d — README: Overview, Install, Peers, Demo, Usage, Props, Scripts, License
- Integrator — lint fix (`src/index.test.ts` unused params); merge-verify build/test/lint/coverage/demo; DoD evidence

## Files Changed

| File | Change Type | Description |
|------|-------------|-------------|
| `tsup.config.ts` | New/updated (task a) | Library bundler config |
| `tsup.config.test.ts` | New (task a) | Config unit assertions |
| `package.json` | Modified (task b) | Entry fields, peers, deps, files |
| `src/package-build-contract.test.ts` | New (task b) | package.json contract tests |
| `src/index.ts` | Modified (task c) | Public barrel exports |
| `src/index.test.ts` | Modified (task c + integrator) | Barrel tests; lint unused-arg fix |
| `README.md` | Rewritten (task d) | Consumer docs |
| `src/readme-contract.test.ts` | New (task d) | README contract tests |
| `docs/stories-implemented/story-5.2-review.md` | New | This review + DoD evidence |

## Patterns Applied

| Pattern | Where Applied | Notes |
|---------|---------------|-------|
| ADR-005 Vite demo + tsup | `tsup.config.ts` + `vite.config.ts` | Dual ESM/CJS + dts |
| ADR-007 Single package | `src/` + `demo/` | Entry remains `src/index.ts` |
| §1.5 peerDependencies | `package.json` + tsup `external` | React not bundled |
| §1.5 dependencies | `react-colorful` in dependencies | Not in tsup external list |
| §1.1 / §6 public exports | `src/index.ts` | Barrel only |
| §5 Documentation | `README.md` | Install, peers, usage, props table |
| §3.7 Configuration | package exports map + documented defaults | Matches dist artifact names |

## Testing Summary

- **Full suite**: **253** passed / **253** total
- **Coverage** (vitest `--coverage` v8): **97.07%** statements overall (≥85%); `src/index.ts` **100%**
- **Lint**: ESLint exit 0
- **Build**: `npm run build` exit 0 (repeat build also exit 0)
- **Demo smoke**: `npm run dev` → Vite ready; `GET http://localhost:5173/` → **200**

**Test Output**:
```
> color-palette-component@0.1.0 test
> vitest run

 Test Files  23 passed (23)
      Tests  253 passed (253)
```

**Build Output**:
```
> color-palette-component@0.1.0 build
> tsup
ESM dist/index.js     28.05 KB
CJS dist/index.cjs     30.16 KB
DTS dist/index.d.ts  2.21 KB
BUILD_EXIT:0
```

**dist/ listing**:
```
index.cjs  index.cjs.map  index.d.cts  index.d.ts  index.js  index.js.map
```

**Coverage Output** (vitest `--coverage`):
```
 % Coverage report from v8
All files          |   97.07 |    93.58 |   95.16 |   97.07 |
 src/index.ts      |     100 |      100 |     100 |     100 |
```

**Lint**:
```
> color-palette-component@0.1.0 lint
> eslint . --ext .ts,.tsx
(exit 0)
```

`lint_clean`: **true**

---

## DoD Evidence

### Gate 1 — Spec Echo

#### User Reference Acceptance Criteria

| # | Requirement | Proof (file:line / command) |
|---|-------------|------------------------------|
| U-AC1 | Production build writes library output to `dist/` | `npm run build` exit 0; `ls dist/` → `index.js`, `index.cjs`, maps |
| U-AC2 | Type declaration files for public API | `dist/index.d.ts` (and `index.d.cts`); exports `ColorPalette`, props, helpers (`dist/index.d.ts:46-77`) |
| U-AC3 | Package entry fields point at built artifacts | `package.json:7-16` → `./dist/index.cjs\|js\|d.ts` |
| U-AC4 | README explains install/peer React, usage, main props | `README.md:9-75` sections Install, Peer dependencies, Usage, Props |
| U-AC5 | React remains external/peer (not bundled incorrectly) | `package.json:26-28` peers; `tsup.config.ts:11` external React; `dist/index.js:8` `from "react"` (not inlined) |
| U-AC6 | No credentials in README or package.json | `grep -nEi 'api[_-]?key\|secret\|password\|token\|AKIA\|Bearer \|sk-' README.md package.json` → **NO_SECRETS** |

#### Agent Reference Acceptance Criteria

| # | Requirement | Proof (file:line / command) |
|---|-------------|------------------------------|
| A-AC1 | `npm run build` exits 0 | Command evidence above; BUILD_EXIT:0; BUILD2_EXIT:0 |
| A-AC2 | `dist/` contains JS + `.d.ts` for entry | `index.js`, `index.cjs`, `index.d.ts` present |
| A-AC3 | `package.json` `types`/`exports` valid relative to `dist` | `package.json:9-16` align with actual artifacts |
| A-AC4 | React listed in `peerDependencies` | `package.json:26-28` |
| A-AC5 | `react-colorful` in `dependencies` | `package.json:30-31`; not in `tsup.config.ts:11` external array |
| A-AC6 | README usage example importing `ColorPalette` | `README.md:39`, `61` |
| A-AC7 | README props: `defaultHex`, `defaultSize`, `defaultHarmony`, `onPaletteChange`, `onCopy` | `README.md:70-74` |
| A-AC8 | No secrets in package metadata/README | Gate 2 secrets grep → NO_SECRETS |
| A-AC9 | Demo still runs after build config changes | `vite.config.ts` + `demo/{index.html,main.tsx,App.tsx}` intact; `npm run dev` → HTTP **200** |

#### Numbered Steps

| Step | Requirement | Proof (file:line) |
|------|-------------|-------------------|
| 1 | Finalize tsup external list and entry | `tsup.config.ts:4-11` |
| 2 | Update package.json main/module/types/exports/files | `package.json:7-17` (aligned with tsup `outExtension` `tsup.config.ts:13-16`) |
| 3 | Ensure `src/index.ts` exports public API only | `src/index.ts:6-19`; test keys only ColorPalette/generatePalette/resolveColorName |
| 4 | Write README sections | `README.md:1-88` Overview…License |
| 5 | Run `npm run build` && `npm test` && `npm run lint` | All exit 0; 253/253 tests |

#### Quality / Must-Read / System responses

| # | Requirement | Proof (file:line / command) |
|---|-------------|------------------------------|
| Q-eslint | ESLint 0 | lint exit 0 |
| Q-tests | Tests pass 100% | 253/253 |
| Q-coverage | ≥85% | 97.07% overall |
| Q-build | Build 0 | BUILD_EXIT:0 |
| SC-7 | Consumable as React/npm component | exports + peers + README import + build artifacts |
| ADR-005 | Vite demo + tsup library | `vite.config.ts`; `tsup.config.ts` |
| ADR-007 | Single package `src/` + `demo/` | Layout intact; demo smoke 200 |
| §1.5 | react/react-dom peers; react-colorful dependency | `package.json:26-31` |
| §5 README | Install, peer deps, ColorPalette example, props table | `README.md` sections |
| §3.7 defaults | defaultHex `#ff0000`, defaultSize `5`, defaultHarmony `analogous` | `README.md:70-72`; `ColorPalette.tsx:37-39` |
| Sys-repeat | Repeat build idempotent (`clean: true`) | `tsup.config.ts:9`; second `npm run build` exit 0 |
| Sys-missing-export | Entry `src/index.ts` exports ColorPalette | `src/index.ts:6`; build would fail if missing |
| Prerequisite 5.1 | No product behavior change beyond export surface | Packaging/docs only; ColorPalette runtime unchanged |
| OUT-publish | No public npm publish required | `private: true` `package.json:4`; README License UNLICENSED |

---

### Gate 2 — Negative-Space Check

Reproducible checks (run from repo root):

```bash
# No secrets in docs/metadata
grep -nEi 'api[_-]?key|secret|password|token|AKIA|Bearer |sk-[a-zA-Z0-9]{10,}' README.md package.json || echo NO_SECRETS
# → NO_SECRETS

# React must remain external in bundle (import, not inlined implementation)
grep -n 'from "react"' dist/index.js | head -3
# → dist/index.js:8 (and other import sites)

# react-colorful must NOT be listed in tsup external (ships as dependency)
grep -n "react-colorful" tsup.config.ts || echo NOT_IN_EXTERNAL
# → NOT_IN_EXTERNAL (only React peers in external array at tsup.config.ts:11)

# OUT: no private registry auth / tokens in repo packaging files
grep -nEi 'registry.npmjs|_authToken|NPM_TOKEN|//.*:_auth' package.json .npmrc 2>/dev/null || echo NO_REGISTRY_AUTH
# → NO_REGISTRY_AUTH (or no .npmrc)

# OUT: no product UI/domain behavior edits required for this story's packaging slice
# (integrator only touched src/index.test.ts lint + evidence files)
```

OUT constraints satisfied: ❌ Actually publishing to public npm; ❌ Changing product behavior beyond export surface; ❌ Private registry auth/tokens in repo; ❌ Secrets in README/package.json.

---

### Gate 3 — Contract Consistency

| Producer / Schema | Consumer / Behavior | Match? |
|-------------------|---------------------|--------|
| tsup outExtension ESM `.js` / CJS `.cjs` + `dts: true` | `package.json` `module`/`main`/`types`/`exports` | Yes — `tsup.config.ts:13-16` ↔ `package.json:7-16` |
| `dist/index.js` + `dist/index.cjs` + `dist/index.d.ts` | exports map paths | Yes — artifacts exist after build |
| `peerDependencies` react/react-dom | tsup `external` React peers; README peer section | Yes — `package.json:26-28`; `tsup.config.ts:11`; `README.md:19-21` |
| `dependencies.react-colorful` | Not in tsup external; host gets via package deps | Yes — `package.json:30-31` |
| Barrel exports `ColorPalette` | README `import { ColorPalette } from '…'` | Yes — `src/index.ts:6`; `README.md:39` |
| `ColorPaletteProps` (`defaultHex`, `defaultSize`, `defaultHarmony`, `onPaletteChange`, `onCopy`, `className`) | README Props table | Yes — `ColorPalette.tsx:25-32`; `README.md:70-75` (story-required five + className) |
| Optional pure API `generatePalette` / `resolveColorName` / `HarmonyMode` / `SwatchDto` | Barrel re-exports + `.d.ts` | Yes — `src/index.ts:7-19`; `dist/index.d.ts:77` |
| Demo script `npm run dev` | `package.json` scripts + vite demo entry | Yes — `package.json:20`; `vite.config.ts:8`; `demo/main.tsx`; HTTP 200 |

No silent export path drift (paths match real dist names). No silent peer omission (React peers + README). Optional props `debug`/`clipboard` exist on component for tests/advanced hosts but are not required by story AC props list — intentional omission from consumer README table (story lists five + className allowed).

---

### Sign-off

Gates 1–3 run and passed. Story **5.2** ✅ Done.
