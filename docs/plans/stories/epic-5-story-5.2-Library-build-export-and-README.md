# Story 5.2: Library build export and README

**File**: `docs/plans/stories/epic-5-story-5.2-Library-build-export-and-README.md`

**BUILDID**: NO-CYCLE | **Epic**: 5 - COPY & SHIP | **ID**: 5.2 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 7  
**Requires**: [5.1]  
**Enables**: []  
**Files Touched**:
  - tsup.config.ts
  - package.json
  - src/index.ts
  - README.md  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** `npm run build` emits distributable JS+DTS; README shows a copy-pasteable `import { ColorPalette } from '…'` example; package.json `exports`/`main`/`module`/`types` point at build output (SC-7). **Mechanism:** tsup bundles `src/index.ts` with React externalized; public barrel exports component + key types; README documents peers and props. **Authz & preconditions:** no auth; consumer must provide React 18+. **Edge & idempotency:** repeat build cleans/recreates `dist/`; missing peer documented; build fails clearly if entry missing. **Regression:** build success; exports resolve; README accuracy; release-blocking if host cannot import the built entry.

---

#### 👤 User Reference

**Description**:  
This story packages the Color Palette so another React application can install and import it like a normal library, with documentation that shows how. Stakeholders can verify the MVP is “embeddable” — not only a local demo. Edge cases: building twice still produces a fresh usable `dist`; the docs state that React must be provided by the host app; secrets never appear in docs or package metadata.

**Acceptance Criteria**:
- A production build command completes successfully and writes library output to `dist/` (or configured outDir).
- Type declaration files are generated for the public API.
- The package entry fields point at the built artifacts.
- README explains install/peer React, basic usage of `ColorPalette`, and main props.
- React remains an external/peer dependency (not bundled into the library incorrectly).
- No credentials appear in README or package.json.

**User Journey** (no role variation — host developers see the same docs):
- **Entry**: Developer opens README after clone/build.
- **Load**: Reads install + peer dependency notes.
- **Render**: Sees usage code sample with `ColorPalette`.
- **Interact**: Runs `npm run build` locally; inspects `dist/` artifacts.
- **Empty/error**: If build fails, error output from tsup/TS is actionable; README still lists prerequisites.
- **Responsive**: N/A (docs); demo remains the visual proof from prior stories.

**Flow Diagram**:

```mermaid
flowchart TD
  A[npm run build] --> B[tsup bundles src/index.ts]
  B --> C{Build ok?}
  C -- no --> D[Fail with compiler/bundler errors]
  C -- yes --> E[dist JS + d.ts written]
  E --> F[package.json exports point to dist]
  F --> G[README documents import + props]
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-7 npm React embed
- `docs/architecture/design/00-system-architecture-greenfield.md` — tsup; peer React; public props API
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — public exports via `src/index.ts`
- Story 5.1 (feature-complete UI before ship polish)

**Description**:  
Finalize `tsup.config.ts` (ESM+CJS or ESM-first per ADR; `dts: true`; `external: ['react','react-dom','react/jsx-runtime','react-colorful']` — **note:** if `react-colorful` should ship inside the library, keep it as a runtime `dependency` and do **not** externalize it; externalize only React peers). Update `package.json`: `files: ["dist"]`, `exports` map, `sideEffects` if needed, remove `"private": true` only if intentionally publishable (MVP may keep private and still prove build — document either choice; prefer keep `private: true` but prove consumability via path/`exports`). Expand `src/index.ts` to export `ColorPalette`, `ColorPaletteProps`, and optionally `generatePalette` / `resolveColorName` / types `HarmonyMode`, `SwatchDto`. Rewrite README: purpose, install, peers, demo script, usage snippet, props table, license stub.

**Acceptance Criteria**:
- [ ] `npm run build` exits 0
- [ ] `dist/` contains JS + `.d.ts` for entry
- [ ] `package.json` `types`/`exports` valid relative to `dist`
- [ ] React listed in `peerDependencies`
- [ ] `react-colorful` in `dependencies`
- [ ] README includes usage example importing `ColorPalette`
- [ ] README props: `defaultHex`, `defaultSize`, `defaultHarmony`, `onPaletteChange`, `onCopy`
- [ ] No secrets in package metadata/README
- [ ] Demo still runs after build config changes

**RBAC Enforcement**:  
No role-differentiated access — single actor.

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| `npm run build` success | Exit 0; dist populated | Overwrite previous dist |
| Repeat build (idempotent) | Exit 0; fresh dist | clean:true removes old |
| Missing src/index export | Build/TS fails | No silent empty package |
| Consumer missing React peer | Install warning / runtime fail in host | Documented in README |
| Unauthorized | N/A | None |
| Secret in README | **Fail AC** | Must not occur |

**QA-observable behaviour**:
- `dist/index.js` (or `.mjs`/`.cjs`) and matching `.d.ts` exist after build.
- README contains an import example string matching exported symbol `ColorPalette`.
- **What does NOT change**: runtime palette behavior already delivered in 5.1; this story is packaging/docs.

**Prerequisites**: 5.1 Done (MVP feature-complete).

**Context**:  
Architecture ADR-005/007, patterns public exports, `docs/requirements.md` SC-7

**Patterns**: Configuration; peerDependencies; barrel exports — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Finalize tsup external list and entry.

2. Update package.json:
   ```json
   {
     "main": "./dist/index.cjs",
     "module": "./dist/index.js",
     "types": "./dist/index.d.ts",
     "exports": {
       ".": {
         "types": "./dist/index.d.ts",
         "import": "./dist/index.js",
         "require": "./dist/index.cjs"
       }
     },
     "files": ["dist"]
   }
   ```
   Align names with actual tsup output.

3. Ensure `src/index.ts` exports public API only (no deep experimental paths required).

4. Write README sections: Overview, Install, Peer dependencies, Demo (`npm run dev`), Usage, Props, Scripts, License.

5. Run `npm run build` && `npm test` && `npm run lint`.

**Tests**:

```ts
// Optional: smoke that dist exists via script in CI — manual OK for MVP
// describe('package exports') can parse package.json exports field
import { readFileSync, existsSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

describe('package build contract', () => {
  it('declares types entry', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.types || pkg.exports?.['.']?.types).toBeTruthy();
  });
});
```

Manual:
- `npm run build` and list `dist/`
- Skim README for accuracy vs actual props

**Quality**: ESLint 0; tests pass; build 0; coverage overall ≥85% project gate as feasible

**OUT**:  
❌ Actually publishing to the public npm registry (document how; don’t require publish)  
❌ Changing product behavior beyond export surface  
❌ Private registry auth / tokens in repo  

**Evidence**:  
- `npm run build` output  
- `ls dist`  
- README excerpt with usage sample
