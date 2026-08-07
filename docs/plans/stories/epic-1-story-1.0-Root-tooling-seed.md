# Story 1.0: Root tooling seed

**File**: `docs/plans/stories/epic-1-story-1.0-Root-tooling-seed.md`

**BUILDID**: NO-CYCLE | **Epic**: 1 - PROJECT FOUNDATION | **ID**: 1.0 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 1  
**Requires**: []  
**Enables**: [1.1, 2.1]  
**Files Touched**:
  - package.json
  - package-lock.json
  - tsconfig.json
  - tsup.config.ts
  - vite.config.ts
  - .eslintrc.cjs
  - .prettierrc
  - .gitignore
  - README.md  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: No — pure infra/seed/config; nothing user-observable in the product UI

---

#### 👤 User Reference

**Description**:  
This story sets up the empty project’s basic engineering “starter kit” so later work can install dependencies, type-check, lint, format, and run tests without each future story inventing its own config. After this story, a developer can clone the repo, install packages, and see a healthy toolchain — but there is not yet a visible color palette product on screen (that arrives in the next story). It solves the problem of two people (or two branches) both creating conflicting root config files. Edge cases handled: ignore patterns for build/test/runtime scratch folders; README that states the package is a React color-palette library under construction; no secrets in any config file.

**Acceptance Criteria**:
- A developer can run install successfully from the project root using the committed package manifest.
- TypeScript, lint, format, Vite/Vitest, and library-build config files exist at the paths listed in this story.
- README briefly describes the Color Palette Component purpose and that implementation is upcoming.
- `.gitignore` excludes node_modules, build outputs, coverage, env files with secrets, and the AIRE parallel runtime folder.
- No product UI is required yet; a blank or placeholder-only repo state after install is acceptable.
- No API keys, passwords, or tokens appear in any file created by this story.

**User Flow**:  
Actor: system — no role variation.

**Flow Diagram**:

```mermaid
flowchart TD
  A[Start story 1.0] --> B[Create root package + TS/Vite/ESLint/Prettier configs]
  B --> C[Write README stub + extend gitignore]
  C --> D[npm install produces lockfile]
  D --> E{Configs valid?}
  E -- no --> F[Fix config / reinstall]
  F --> D
  E -- yes --> G[Story 1.0 done — unblocks 1.1 and 2.1]
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — product is React npm Color Palette Component (MVP)
- `docs/architecture/design/00-system-architecture-greenfield.md` — Vite demo + tsup library; Vitest; React peer
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — folder layout, naming, shared_files, peerDeps
- `docs/plans/dependency-graph.yml` — story 1.0 wave 1 seed ownership of shared configs

**Description**:  
Create the single-package greenfield root so all later stories **modify** rather than **create** shared tooling files. Establish `package.json` with name/version/private-or-publishable fields, scripts (`dev`/`test`/`build`/`lint` stubs pointing at Vite/Vitest/tsup/ESLint), `peerDependencies` for `react` and `react-dom` (18+), and `devDependencies` for TypeScript, Vite, Vitest, Testing Library, tsup, ESLint, Prettier, and React types. Add `tsconfig.json` (strict), `vite.config.ts` (demo + vitest test config), `tsup.config.ts` (library entry placeholder `src/index.ts` — file may not exist until 1.1; config may reference the future entry), ESLint + Prettier configs, README stub, and gitignore entries. Run install to generate `package-lock.json`. Do **not** implement ColorPalette UI or domain code in this story.

**Acceptance Criteria**:
- [ ] `package.json` exists with scripts: at least `dev`, `test`, `build`, `lint` (may no-op or fail until sources exist — prefer configs that don’t crash on empty `src` if possible; otherwise document that `build`/`test` succeed only after 1.1+)
- [ ] `react` and `react-dom` are **peerDependencies** (^18); not bundled as hard runtime deps incorrectly
- [ ] `tsconfig.json` enables `strict` and resolves `.ts`/`.tsx`
- [ ] `vite.config.ts` configured for Vitest (`test` block) and demo root `demo/` (or documented equivalent)
- [ ] `tsup.config.ts` targets ESM (and CJS if chosen in architecture) with dts generation; entry `src/index.ts`
- [ ] `.eslintrc.cjs` + `.prettierrc` exist; lint command runnable
- [ ] `.gitignore` includes `node_modules/`, `dist/`, `coverage/`, `.env*`, `docs/plans/.parallel/`
- [ ] `README.md` states project name, one-paragraph purpose, and “status: scaffolding”
- [ ] `npm install` completes; `package-lock.json` committed
- [ ] No secrets/credentials in any created file
- [ ] No `src/ui` or domain implementation beyond what configs require

**RBAC Enforcement**:  
No role-differentiated access — single actor.

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| Fresh clone + `npm install` with valid Node | Exit 0; lockfile present | `node_modules` created locally (not committed) |
| Repeat `npm install` (idempotent) | Exit 0 | Lockfile unchanged aside from incidental npm noise; no duplicate package.json |
| Missing Node / unsupported engine | Install fails with clear npm/engine error | No partial silent “success” |
| Accidental secret in `.env` created by developer | N/A to this story’s files | `.gitignore` must already ignore `.env*` so secrets aren’t proposed for commit |
| `npm run lint` before any `src` | Exit 0 or documented empty-pass; must not require UI | None |
| Wrong working directory | Commands fail predictably | None |

**Prerequisites**: None (wave 1 root). Confirm Epic 1 numbering and `BUILDID: NO-CYCLE`.

**Context**:  
`docs/requirements.md`, `docs/architecture/design/00-system-architecture-greenfield.md`, `docs/architecture/design/01-patterns-and-standards-greenfield.md`, `docs/plans/dependency-graph.yml`, `docs/plans/implementation-plan.md`

**Patterns**: Project Structure, Dependency management (peer React), Configuration Pattern, File/Module Boundary Map (`shared_files` seed) — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Initialize `package.json` at repo root with package metadata and scripts:
   ```json
   {
     "name": "color-palette-component",
     "version": "0.1.0",
     "private": true,
     "type": "module",
     "scripts": {
       "dev": "vite --config vite.config.ts",
       "test": "vitest run",
       "test:watch": "vitest",
       "build": "tsup",
       "lint": "eslint . --ext .ts,.tsx"
     },
     "peerDependencies": {
       "react": "^18.0.0",
       "react-dom": "^18.0.0"
     },
     "devDependencies": {
       "@types/react": "^18.0.0",
       "@types/react-dom": "^18.0.0",
       "typescript": "^5.0.0",
       "vite": "^5.0.0",
       "vitest": "^2.0.0",
       "jsdom": "^24.0.0",
       "@testing-library/react": "^16.0.0",
       "@testing-library/jest-dom": "^6.0.0",
       "tsup": "^8.0.0",
       "eslint": "^8.0.0",
       "prettier": "^3.0.0",
       "react": "^18.0.0",
       "react-dom": "^18.0.0"
     }
   }
   ```
   (Pin exact versions at implement time; keep React as peer + install as devDependency for local demo/tests.)

2. Add `tsconfig.json` with `"strict": true`, `"jsx": "react-jsx"`, include `src` and `demo`.

3. Add `vite.config.ts` with Vitest `environment: 'jsdom'` and demo root:
   ```ts
   import { defineConfig } from 'vitest/config';
   import react from '@vitejs/plugin-react'; // add dep if used

   export default defineConfig({
     plugins: [/* react() when plugin added */],
     root: 'demo',
     test: {
       environment: 'jsdom',
       include: ['../src/**/*.test.ts', '../src/**/*.test.tsx'],
     },
   });
   ```
   Adjust paths so Vitest resolves `src/**/*.test.ts*` from repo layout; document final layout in README if non-obvious.

4. Add `tsup.config.ts`:
   ```ts
   import { defineConfig } from 'tsup';

   export default defineConfig({
     entry: ['src/index.ts'],
     format: ['esm', 'cjs'],
     dts: true,
     splitting: false,
     sourcemap: true,
     clean: true,
     external: ['react', 'react-dom', 'react/jsx-runtime'],
   });
   ```

5. Add `.eslintrc.cjs` and `.prettierrc` (TypeScript + React friendly defaults). Prefer Prettier single quotes / trailing commas consistent with patterns doc.

6. Ensure `.gitignore` contains at minimum:
   ```
   node_modules/
   dist/
   coverage/
   .env
   .env.*
   docs/plans/.parallel/
   ```
   Preserve existing AIRE-managed ignore block; only append missing entries outside that block if required.

7. Write `README.md` stub: title **Color Palette Component**, one paragraph vision from requirements, status **Scaffolding (story 1.0)**, note upcoming demo in story 1.1.

8. Run `npm install` to produce `package-lock.json` and verify no credential files were created.

9. Smoke: `npm run lint` (allow empty) — fix config if command missing binaries.

**Tests**:

```ts
// No production unit tests required for config-only seed.
// Manual verification checklist (run and paste output in story review):
// 1) npm install
// 2) test -f package.json && test -f tsconfig.json && test -f vite.config.ts
// 3) test -f tsup.config.ts && test -f .eslintrc.cjs && test -f .prettierrc
// 4) grep -n "docs/plans/.parallel" .gitignore
// 5) npm run lint
```

Manual:
- Confirm README mentions Color Palette Component
- Confirm no `.env` with secrets was committed
- Confirm `package-lock.json` exists after install

**Quality**: ESLint config present; no secrets; install succeeds; coverage N/A for config-only (document in evidence)

**OUT**:  
❌ Implementing `ColorPalette` UI or domain color math  
❌ Adding `react-colorful` (story 2.2)  
❌ Publishing to npm  
❌ Creating backend/API  
❌ Storybook setup (optional later)  
❌ Changing AIRE `SPEC/` framework files  

**Evidence**:  
- Terminal output of `npm install` and `npm run lint`  
- List of created files  
- Snippet of `package.json` peerDependencies  
- Confirmation `.gitignore` includes `docs/plans/.parallel/`
