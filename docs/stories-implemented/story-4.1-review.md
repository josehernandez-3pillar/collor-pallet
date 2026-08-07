# Story Review: 4.1 CSS nearest color naming

**Story**: CSS nearest color naming  
**Developer**: INTEGRATOR (components a/b by DEV agents)  
**BUILDID**: NO-CYCLE | **Epic**: 4 | **Date**: 2026-07-17  
**Status**: DONE — all ACs met; DoD gates passed

---

## What Was Implemented

- Static CSS named-color catalog `CSS_NAMED_COLORS` (148 entries; UPPERCASE `#RRGGBB`)
- Domain `nearestName(color)` via squared Euclidean RGB distance over the catalog
- Application use case `resolveColorName(hex)` — `Color.fromHex` + `nearestName`
- Co-located Vitest AAA suites for catalog/nearest-name and resolve-color-name
- No SwatchBar UI (OUT for 4.2); no Pantone / ML naming

## Files Changed

| File | Change Type | Description |
|------|-------------|-------------|
| `src/domain/naming/css-named-colors.ts` | New | CSS named-color catalog (148) |
| `src/domain/naming/nearest-name.ts` | New | Euclidean RGB nearest-neighbor |
| `src/domain/naming/nearest-name.test.ts` | New | Catalog + nearestName tests (8) |
| `src/application/resolve-color-name.ts` | New | resolveColorName use case |
| `src/application/resolve-color-name.test.ts` | New | Use-case tests (7) |
| `docs/stories-implemented/story-4.1-review.md` | New | This review + DoD evidence |

## Patterns Applied

| Pattern | Where Applied | Notes |
|---------|---------------|-------|
| Pure domain catalog (§1.1 / §8) | `css-named-colors.ts` | Plain module export; no Singleton |
| Nearest-neighbor (ADR-004) | `nearest-name.ts` | Squared Euclidean RGB; formula in comment |
| Use Case (§8) | `resolve-color-name.ts` | Thin `fromHex` → `nearestName` |
| Domain purity (§1.1) | `src/domain/naming/**` | Zero React/DOM |
| Vitest AAA (§4.1) | `*.test.ts` | Strong expects; co-located |

## Testing Summary

- **Unit Tests**: **130** total suite, all passing
- **Story-focused**: nearest-name 8 + resolve-color-name 7 = **15** story tests
- **Coverage (naming + resolve-color-name)**: **100%** lines (target ≥85%)
- **Lint**: ESLint exit 0
- **Catalog size**: **148** CSS named-color entries

**Test Output**:
```
> color-palette-component@0.1.0 test
> vitest run

 ✓ src/domain/naming/nearest-name.test.ts (8 tests)
 ✓ src/application/resolve-color-name.test.ts (7 tests)
 … (other suite files)

 Test Files  11 passed (11)
      Tests  130 passed (130)
```

**Coverage Output** (vitest `--coverage`, include naming + resolve-color-name):
```
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |     100 |      100 |     100 |     100 |
 application       |     100 |      100 |     100 |     100 |
  resolve-color-name.ts | 100 |      100 |     100 |     100 |
 domain/naming     |     100 |      100 |     100 |     100 |
  css-named-colors.ts |  100 |      100 |     100 |     100 |
  nearest-name.ts  |     100 |      100 |     100 |     100 |
-------------------|---------|----------|---------|---------|-------------------
```

**Lint Output**:
```
> eslint . --ext .ts,.tsx
(exit 0)
```

`lint_clean`: **true**

---

## DoD Evidence

### Gate 1 — Spec Echo

#### User Reference Acceptance Criteria

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| U-AC1 | Exact/near-exact standard colors → expected CSS name | `resolve-color-name.test.ts:6-36` (red/white/black); `nearest-name.test.ts:33-64` |
| U-AC2 | Every valid hex → non-empty name | `resolve-color-name.test.ts:39-48`, `70-99`; `nearest-name.test.ts:66-107` |
| U-AC3 | Same hex → same name (idempotent) | `resolve-color-name.test.ts:50-60` |
| U-AC4 | Invalid hex rejected (error), not named | `resolve-color-name.test.ts:62-68` throws `DomainError` |
| U-AC5 | No swatch UI required | Story Files Touched domain/application only; Gate 2 — no SwatchBar |

#### Agent Reference Acceptance Criteria

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| A-AC1 | `css-named-colors.ts` exports catalog `{ name; hex }[]` | `css-named-colors.ts:7-10`; `CSS_NAMED_COLORS` array |
| A-AC2 | `nearestName(color)` returns non-empty string | `nearest-name.ts:9-24`; tests mid/random hex |
| A-AC3 | Exact hex match returns that keyword when in catalog | `nearest-name.test.ts:33-64` (`#FF0000`→red, `#FFFFFF`→white, `#000000`→black) |
| A-AC4 | `resolveColorName` integrates Color parsing + nearestName | `resolve-color-name.ts:8-9` |
| A-AC5 | Tests: red/white; mid non-empty; invalid throw | `resolve-color-name.test.ts` (all cases) |
| A-AC6 | Idempotent repeats | `resolve-color-name.test.ts:50-60` |
| A-AC7 | Domain React-free | Gate 2 grep — no matches under `src/domain/naming/` |

#### Numbered Steps

| Step | Requirement | Proof (file:line) |
|------|-------------|-------------------|
| 1 | `css-named-colors.ts` UPPERCASE hex catalog | `css-named-colors.ts:1-10`; hex policy test `nearest-name.test.ts:12-17` |
| 2 | Distance + `nearestName` per Euclidean RGB formula | `nearest-name.ts:4-24` |
| 3 | `resolveColorName(hex)` use case | `resolve-color-name.ts:8-9` |
| 4 | Tests for exact and non-empty guarantees | Both test files; suite green |

#### Must Read / Context requirements

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| MR-SC5 | Nearest CSS/common name for any hex | Catalog + `nearestName` + `resolveColorName` |
| MR-Assumptions | CSS/common names OK (not Pantone) | Catalog keywords; Gate 2 no Pantone |
| MR-Arch ResolveUC | hex → nearest name string | `resolve-color-name.ts:8-9` |
| MR-Arch Catalog | CssNamedColorCatalog + distance | `css-named-colors.ts` + `nearest-name.ts` |
| MR-Pat §1.1 | naming under `src/domain/naming/`; no React | Gate 2; file layout |
| MR-Pat §4.1/§4.3 | Vitest AAA; coverage ≥85% | Co-located tests; coverage 100% |
| MR-Quality | ESLint 0; tests 100%; coverage ≥85% | Proven above |

**AC-row count check**: User ACs **5/5** + Agent ACs **7/7** = all story ACs present with proof. Steps **4/4**. Must Read rows proven.

### Gate 2 — Negative-Space Check

| Rule | Check (reproducible) | Result |
|------|----------------------|--------|
| No React/DOM in naming / resolve-color-name | `grep -n "react\\|document\\|window\\|HTMLElement" src/domain/naming/*.ts src/application/resolve-color-name.ts` | No matches |
| ❌ SwatchBar UI (4.2 OUT) | No `src/ui/SwatchBar` | Absent |
| ❌ Brand Pantone names | No Pantone references in story files | OK |
| ❌ ML naming APIs | No external namer package | OK |
| Domain React-free | `src/domain/naming/**` pure TS | OK |
| Catalog non-empty | `CSS_NAMED_COLORS.length > 0` (148 entries); tested | OK |

### Gate 3 — Contract Consistency

| Producer / contract | Consumer / behavior | Match? |
|---------------------|---------------------|--------|
| Story Step 2: squared Euclidean RGB over catalog | `nearest-name.ts:14-22` | ✅ |
| Story Step 3: `nearestName(Color.fromHex(hex))` | `resolve-color-name.ts:8-9` | ✅ |
| System: `#FF0000` → `'red'` (canonical casing via toLowerCase assert) | `resolve-color-name.test.ts:6-15` | ✅ |
| System: idempotent repeat | `resolve-color-name.test.ts:50-60` | ✅ |
| System: uncommon hex → non-empty closest | `#123456` + 20-sample property tests | ✅ |
| System: invalid → `DomainError` via `Color.fromHex` | `resolve-color-name.test.ts:62-68` | ✅ |
| Application → domain only | resolve imports Color + nearestName only | ✅ |
| Sibling contract a→b | b imports `nearestName`; does not reimplement catalog | ✅ |

### Gate result

| Gate | Result |
|------|--------|
| Gate 1 Spec Echo | **passed** |
| Gate 2 Negative-Space | **passed** |
| Gate 3 Contract Consistency | **passed** |
| AC covered | **7 / 7** (Agent ACs; User ACs 5/5 also proven) |
| DoD gates | **passed** |
| Lint clean | **true** |
| Coverage (naming + resolve-color-name) | **100%** |

---

## Challenges Encountered

| Challenge | Resolution | Time Spent |
|-----------|------------|------------|
| Prior integrator run failed: full suite blocked on missing `src/domain/harmony/index.ts` (story 3.1 incomplete) | Re-ran after 3.1 shipped harmony barrel; full suite 130/130 | — |

## Deviations from Plan

- None material. Catalog is a comprehensive CSS named-color list (148 entries) rather than a minimal common-keyword subset.

## Lessons Learned

1. Parallel stories that share the suite must wait for prerequisite barrels (3.1 harmony) before integrator can claim full-suite 100%.
2. Thin application use cases stay at 100% coverage when tests cover success, idempotency, and DomainError paths.

## Next Steps

- [x] Ready for code review
- [x] Story gates complete — parent aggregator owns `docs/status.md`
- [ ] Story 4.2 wires names under SwatchBar UI
