# Code Review - Story 1.0: Root tooling seed

**Date**: 2026-07-16  
**Reviewed By**: REVIEWER Agent  
**Review Number**: 1  
**Review Mode**: INITIAL_REVIEW  
**Status**: ⚠️ APPROVED WITH COMMENTS

---

## Review Metadata

**Previous Review**: None  
**Previous Status**: N/A  
**Files Changed Since Last Review**: N/A (first review)  
**Severity Threshold Applied**: All

**Story file**: `docs/plans/stories/epic-1-story-1.0-Root-tooling-seed.md`  
**Self-review**: `docs/stories-implemented/story-1.0-review.md`  
**Tracker**: LOCAL (Jira/GitHub/AzureDevOps all LOCAL)

---

## Review Summary

**Components Reviewed**: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `tsup.config.ts`, `.eslintrc.cjs`, `.prettierrc`, `.gitignore`, `README.md`  
**Lines of Code**: ~186 across config/docs (config-only story)  
**Tests Reviewed**: N/A for production unit tests (story explicitly config-only); current suite 27/27 green from later stories  
**Coverage**: N/A for story 1.0 scope (documented)

**Overall Assessment**: Story 1.0 ACs are met — peer React, strict TS, Vite/Vitest/tsup/ESLint/Prettier seed, gitignore (including `docs/plans/.parallel/`), lockfile, no product UI required. No hardcoded secrets. Residual **High** supply-chain CVEs in locked `vite`/`vitest` should be addressed via dependency upgrades (not story-scope logic defects).

---

## Checklist Results

### Correctness
- [x] ✅ Tooling scripts and configs match story contract
- [x] ✅ Edge cases documented (`build`/`test`/`dev` after sources exist)
- [x] ✅ No secrets in story files
- [x] ✅ AIRE `.gitignore` block preserved; project ignores appended outside markers

### Pattern Adherence
- [x] ✅ React as `peerDependencies` + local `devDependencies` (`01-patterns` §1.5)
- [x] ✅ Shared root configs ownership matches dependency-graph wave 1
- [x] ✅ Prettier single quotes / trailing commas (`01-patterns` §1.4)
- [x] ✅ File organization: root tooling only (OUT: no ColorPalette/domain in this story)

### Testing
- [x] ✅ Unit tests N/A (story Tests section = manual checklist)
- [x] ✅ Self-review documents manual verification + lint exit 0
- [x] ✅ Lint currently clean (`npm run lint` verified this review)

### Documentation
- [x] ✅ Self-review exists with DoD Spec Echo
- [x] ✅ README purpose paragraph present
- [x] ⚠️ README status line now reflects story 1.1 (expected post-1.1 drift; see ISS-004)

### Security
- [x] ✅ No hardcoded secrets/credentials (codeguard-1-hardcoded-credentials)
- [x] ✅ `.env` / `.env.*` ignored
- [x] 🟠 Known CVEs in vite/vitest lock ranges (see ISS-001, ISS-002)
- [x] 🟡 Broader secret-path ignores missing (see ISS-003)

### SOLID / Anti-Monolith
- [x] ✅ N/A for application modules — config seed only; no god classes or domain coupling introduced by 1.0

---

## Issues Found

### ISS-001: Upgrade vitest past GHSA-5xrq-8626-4rwp 🟠 High

**Category**: Security / Supply chain  
**File**: `package.json:36` (`vitest`), `package-lock.json`  
**Pattern Reference**: `docs/architecture/design/01-patterns-and-standards-greenfield.md` §1.5; codeguard supply-chain

**Issue**:  
`npm audit` reports a Critical advisory on Vitest UI server (arbitrary file read/exec when UI listens). Scripts use `vitest` / `vitest run` (no `--ui`), but the vulnerable package version remains locked.

**Suggested Fix**:  
Bump `vitest` (and align `@vitest/*` if any) to a patched release; re-run `npm install` and `npm audit`.

**Why This Matters**: Dev tooling CVEs still expand local attack surface if UI/features are enabled later.

---

### ISS-002: Upgrade vite past server.fs / path advisories 🟠 High

**Category**: Security / Supply chain  
**File**: `package.json:35` (`vite`), `package-lock.json`  
**Pattern Reference**: codeguard supply-chain / devops

**Issue**:  
High-severity Vite advisories (e.g. `server.fs.deny` bypass on Windows, related path issues on older 5.x lines) affect local `npm run dev`.

**Suggested Fix**:  
Upgrade `vite` (and `@vitejs/plugin-react` as needed) to patched ranges; keep `server.host` default (localhost). Re-audit.

**Why This Matters**: Demo server is the primary local surface after story 1.1+.

---

### ISS-003: Expand `.gitignore` for common credential paths 🟡 Medium

**Category**: Security  
**File**: `.gitignore:16-21`  
**Pattern Reference**: Story AC-7 / user AC secrets; codeguard-1-hardcoded-credentials

**Issue**:  
`.env` / `.env.*` are ignored, but common accidental-commit paths (`.npmrc` with auth tokens, `*.pem` / `*.key`, `credentials*.json`) are not listed.

**Suggested Fix**:
```gitignore
.npmrc
*.pem
*.key
credentials*.json
id_rsa
id_rsa.pub
```
(Append outside the AIRE-managed block.)

---

### ISS-004: README status drifted past story 1.0 wording 🟢 Low

**Category**: Documentation  
**File**: `README.md:5`  
**Pattern Reference**: Story AC-8 (“status: scaffolding”)

**Issue**:  
At 1.0 completion, README said Scaffolding (story 1.0). It now says Walking skeleton (story 1.1) — expected later-story update, not a 1.0 defect. `package.json` description still notes scaffolding (story 1.0).

**Suggested Fix**: None for 1.0 approval; keep README current as stories advance.

---

### ISS-005: ESLint 8 is EOL 🟢 Low

**Category**: Maintainability / Supply chain  
**File**: `package.json:26`  
**Pattern Reference**: codeguard supply-chain

**Issue**: `eslint@^8` receives no further security patches; prefer ESLint 9 when the team schedules a tooling bump.

**Suggested Fix**: Plan ESLint 9 + flat config migration in a dedicated chore story.

---

## Issue Summary

| # | ID | Severity | Category | File | Status |
|---|-----|----------|----------|------|--------|
| 1 | ISS-001 | 🟠 High | Security | package.json:36 | Should Fix |
| 2 | ISS-002 | 🟠 High | Security | package.json:35 | Should Fix |
| 3 | ISS-003 | 🟡 Medium | Security | .gitignore | Can Fix |
| 4 | ISS-004 | 🟢 Low | Documentation | README.md:5 | Optional / informational |
| 5 | ISS-005 | 🟢 Low | Maintainability | package.json:26 | Optional |

**Summary**:
- Blockers: 0
- High: 2 (dependency upgrades)
- Medium: 1
- Low: 2

---

## What Was Done Well

1. ✅ Clear peerDependency boundary for React (library-safe)
2. ✅ Strict TypeScript + jsx + include `src`/`demo`
3. ✅ tsup externalizes React; ESM+CJS + dts
4. ✅ Vitest jsdom + demo `root: 'demo'` aligned with architecture
5. ✅ Self-review with Spec Echo and evidence
6. ✅ Zero secrets in scoped configs (hardcoded-credentials rule clean)

---

## AC Trace (story Agent AC)

| AC | Result |
|----|--------|
| scripts `dev`/`test`/`build`/`lint` | ✅ |
| react peerDeps ^18 | ✅ |
| tsconfig strict + tsx | ✅ |
| vite Vitest + demo root | ✅ |
| tsup entry + formats + dts | ✅ |
| eslint + prettier + lint runnable | ✅ (verified) |
| gitignore required entries | ✅ |
| README purpose + status (at 1.0) | ✅ (later 1.1 status update noted) |
| lockfile after install | ✅ |
| no secrets | ✅ |
| no src/ui/domain in 1.0 | ✅ (at delivery; later stories added `src/` OUT of 1.0 scope) |

---

## Approval Status

**Decision**: ⚠️ APPROVED WITH COMMENTS

**Reason**: All story acceptance criteria and OUT constraints are satisfied. No blockers or hardcoded secrets. Two High supply-chain findings (vite/vitest) should be remediated via dependency bumps before treating tooling as production-hardened.

**Next Steps**:
1. Prefer `aire-dev-remediate` against this report for ISS-001 / ISS-002 (and optionally ISS-003)
2. Or continue implementation and schedule a tooling security bump story
3. Re-request review only if remediate changes configs/lockfile materially

---

## Sign-Off

**Reviewer**: REVIEWER Agent  
**Date**: 2026-07-16  
**Signature**: Approved With Comments

### Rules applied (why)

- **codeguard-1-hardcoded-credentials**: scanned story 1.0 configs — no passwords/API keys/tokens/private keys.
- **codeguard supply-chain / devops**: flagged locked vite/vitest advisories from secure review.
- **aire-review-rulebook**: no approval with blockers; High issues documented with fixes; evidence verified (`npm run lint`, lockfile present).
- **SOLID/anti-monolith**: N/A beyond confirming 1.0 did not introduce application monoliths.
