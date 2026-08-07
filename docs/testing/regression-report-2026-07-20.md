# Regression Test Report

**Date**: 2026-07-20  
**Build**: Current (post-validation re-run) vs Baseline `validation-report-full-2026-07-20.md`  
**Tested By**: QA Agent  
**Baseline**: `docs/testing/validation-report-full-2026-07-20.md`  
**Code changes since baseline**: None detected (same session re-run; workspace not a git repo)

---

## Summary

**Overall Status**: 🟢 NO REGRESSIONS

**New Failures**: 0  
**Fixed Issues**: 0 (no prior test failures in baseline)  
**Flaky Tests**: 0  

Automated suite remains **253/253** with **97.07%** coverage; lint and build still exit 0. Residual baseline findings (tooling CVEs BUG-001) are unchanged — not new regressions.

---

## Test Suite Comparison

| Category | Previous Build (baseline) | Current Build | Change |
|----------|---------------------------|---------------|--------|
| Total Tests | 253 | 253 | 0 |
| Passed | 253 | 253 | 0 |
| Failed | 0 | 0 | 0 |
| Skipped | 0 | 0 | 0 |
| Test Files | 23 | 23 | 0 |
| Coverage (stmts/lines) | 97.07% | 97.07% | 0 |
| Coverage (branch) | 93.58% | 93.58% | 0 |
| Lint | exit 0 | exit 0 | 0 |
| Build | exit 0 | exit 0 | 0 |

---

## New Failures (Regressions)

| Test ID | Test Name | Category | Previous | Current | Severity | Investigation |
|---------|-----------|----------|----------|---------|----------|---------------|
| — | — | — | — | — | — | None |

---

## Regression Details

None.

---

## Fixed Issues

| Test ID | Test Name | Previous | Current | Notes |
|---------|-----------|----------|---------|-------|
| — | — | — | — | No failing tests in baseline suite |

---

## Flaky Tests

| Test ID | Test Name | Pass Rate | Recommendation |
|---------|-----------|-----------|----------------|
| — | — | — | None observed (single re-run; both green) |

---

## Coverage Changes

**New Code Coverage**: 97.07% (unchanged from previous)

**Areas with Improved Coverage**: None  

**Areas with Decreased Coverage**: None  

Uncovered areas unchanged vs baseline (e.g. `demo/*`, `clipboard.ts` type-only port, `clipboard-browser.ts` lines 10–11).

---

## Recommendations

1. 🟢 **No regressions** — automated release path for test suite remains clear.
2. Residual from baseline (not regressions): upgrade vite/vitest (BUG-001) when ready via `aire-dev-remediate`.
3. Optional: `aire-qa-triage` only if prioritizing BUG-001 / process findings — not required for suite health.

---

## Evidence

```
Test Files  23 passed (23)
     Tests  253 passed (253)
All files | 97.07% stmts | 93.58% branch | 95.16% funcs | 97.07% lines
npm run lint → exit 0
npm run build → exit 0 (dist/index.js, index.cjs, index.d.ts)
TEST_EXIT:0
```

Baseline reference: `docs/testing/validation-report-full-2026-07-20.md` (253/253, 97.07%).
