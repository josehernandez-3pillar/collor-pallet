# Story Review: 2.1 Color and PaletteSize domain

**Story**: Color and PaletteSize domain  
**Developer**: INTEGRATOR (components a/b by DEV agents)  
**BUILDID**: NO-CYCLE | **Epic**: 2 | **Date**: 2026-07-16  
**Status**: DONE — all ACs met; DoD gates passed

---

## What Was Implemented

- `DomainError` + `Color` value object (`fromHex` / `toHex` / `toRgb` / `toHsl` / `equals`) with UPPERCASE `#RRGGBB` normalization, trim-then-validate, shorthand reject
- Exported `rgbToHsl` / `hslToRgb` helpers for later harmony hue rotation
- `PaletteSize` value object accepting only 2|3|4|5; reuses `DomainError` from `color.ts`
- Co-located Vitest AAA suites for both modules
- No public `src/index.ts` re-exports (story Files Touched / ACs are domain-only; ColorPalette stub exports preserved)

## Files Changed

| File | Change Type | Description |
|------|-------------|-------------|
| `src/domain/color.ts` | New | DomainError, Color VO, rgbToHsl/hslToRgb |
| `src/domain/color.test.ts` | New | Color/DomainError/HSL tests (17) |
| `src/domain/palette-size.ts` | New | PaletteSize VO (2–5) |
| `src/domain/palette-size.test.ts` | New | PaletteSize tests (9) |
| `docs/stories-implemented/story-2.1-review.md` | New | This review + DoD evidence |

## Patterns Applied

| Pattern | Where Applied | Notes |
|---------|---------------|-------|
| Value Object | `color.ts`, `palette-size.ts` | Private ctor + static factory |
| DomainError | `color.ts`; imported by `palette-size.ts` | `name='DomainError'`; message includes bad value |
| Domain purity | `src/domain/*` | Zero React/DOM imports |
| Vitest AAA | `*.test.ts` | Co-located; strong expects |

## Testing Summary

- **Unit Tests**: 26 domain (17 color + 9 palette-size) + 1 existing UI stub = **27** total, all passing
- **Integration / E2E**: N/A — domain story; unit suite is the full story suite
- **Coverage (domain files)**: **90.52%** lines overall (`color.ts` 89.41%, `palette-size.ts` 100%) — target ≥85%

**Test Output**:
```
> color-palette-component@0.1.0 test
> vitest run

 ✓ src/domain/palette-size.test.ts (9 tests)
 ✓ src/domain/color.test.ts (17 tests)
 ✓ src/ui/ColorPalette.test.tsx (1 test)

 Test Files  3 passed (3)
      Tests  27 passed (27)
```

**Coverage Output** (vitest `--coverage`, include `src/domain/**`):
```
 % Coverage report from v8
-----------------|---------|----------|---------|---------|---------------------
File             | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------|---------|----------|---------|---------|---------------------
All files        |   90.52 |    72.72 |     100 |   90.52 |
 color.ts        |   89.41 |    65.38 |     100 |   89.41 | ...2-43,45-46,64-66
 palette-size.ts |     100 |      100 |     100 |     100 |
-----------------|---------|----------|---------|---------|---------------------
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

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| U-AC1 | Color from valid six-digit hex with `#` | `src/domain/color.ts:85-94`; `src/domain/color.test.ts:11-21` |
| U-AC2 | Invalid hex rejected with clear error | `src/domain/color.ts:87-88`; `src/domain/color.test.ts:45-79` |
| U-AC3 | MVP full `#RRGGBB` only — shorthand rejected | `src/domain/color.ts:18,87-88`; `src/domain/color.test.ts:54-70` |
| U-AC4 | Palette size accepts only 2, 3, 4, or 5 | `src/domain/palette-size.ts:12-16`; `src/domain/palette-size.test.ts:6-48` |
| U-AC5 | Other sizes rejected with clear error | `src/domain/palette-size.ts:13-14`; `src/domain/palette-size.test.ts:50-93` |
| U-AC6 | Same valid hex twice → equal comparable colors | `src/domain/color.ts:109-111`; `src/domain/color.test.ts:146-163` |
| U-AC7 | No React UI required for this story | Story Files Touched domain-only; no new `src/ui/**` from 2.1; integrator left `src/index.ts` stub-only |

#### Agent Reference Acceptance Criteria

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| A-AC1 | `Color.fromHex` validates `/^#[0-9A-Fa-f]{6}$/` after trim; shorthand policy = reject | `src/domain/color.ts:18,86-88`; `src/domain/color.test.ts:34-70` |
| A-AC2 | `toHex()` returns normalized `#RRGGBB` | `src/domain/color.ts:90,97-99`; `src/domain/color.test.ts:23-32,82-93` |
| A-AC3 | `toRgb()` returns `{r,g,b}` 0–255 integers | `src/domain/color.ts:101-103`; `src/domain/color.test.ts:96-109` |
| A-AC4 | `toHsl()` `{h,s,l}` — h∈[0,360), s/l∈[0,1] | `src/domain/color.ts:3-4,105-107`; `src/domain/color.test.ts:124-142` |
| A-AC5 | `Color.equals` for same normalized hex | `src/domain/color.ts:109-111`; `src/domain/color.test.ts:145-172` |
| A-AC6 | `PaletteSize.from(n)` → `.value` is 2\|3\|4\|5 | `src/domain/palette-size.ts:3,9-16`; `src/domain/palette-size.test.ts:6-48` |
| A-AC7 | Invalid inputs throw `DomainError` with bad value in message | `src/domain/color.ts:8-12,88`; `src/domain/palette-size.ts:14`; tests assert message |
| A-AC8 | Unit tests ≥85% on these domain files | Coverage: color 89.41%, palette-size 100%, all 90.52% (report above) |
| A-AC9 | No React imports in domain files | Gate 2 grep: no matches in `src/domain/*.ts` |

#### Numbered Steps

| Step | Requirement | Proof (file:line) |
|------|-------------|-------------------|
| 1 | DomainError + Color in `color.ts` per sketch (trim, regex, UPPERCASE, RGB, toHsl via rgbToHsl, equals) | `src/domain/color.ts:8-112` |
| 2 | PaletteSize in `palette-size.ts`; import DomainError; reject non-2\|3\|4\|5 | `src/domain/palette-size.ts:1-18` |
| 3 | Tests covering happy path, normalization, invalid, HSL round-trip (pure red) | `src/domain/color.test.ts`; `src/domain/palette-size.test.ts` |
| 4 | `npm test`; coverage ≥85% on these files | Test + coverage output above |

#### Must Read / Context requirements

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| MR-SC1 | Valid `#RRGGBB` domain guarantee | `src/domain/color.ts:18,85-94,97-99` |
| MR-SC2 | Palette sizes only 2–5 | `src/domain/palette-size.ts:12-16` |
| MR-FC4 | Invalid hex unacceptable — DomainError, never silent | `src/domain/color.ts:87-88`; `src/domain/color.test.ts:45-79` |
| MR-QG | Coverage ≥85% on touched packages | Coverage report: 90.52% domain lines |
| MR-Arch Color VO | Parse/format hex; RGB↔HSL; equality; normalize consistently (UPPERCASE) | `src/domain/color.ts:1-5,20-77,79-112` |
| MR-Arch PaletteSize | Constrain 2\|3\|4\|5; reject others | `src/domain/palette-size.ts:9-17` |
| MR-Arch Tech | Custom pure TS HSL/hex; no heavy color libs | `src/domain/color.ts` — no third-party color imports |
| MR-Pat §1.1 | domain/ pure TS — no React/DOM | Gate 2; file headers `src/domain/color.ts:5`, `palette-size.ts:7` |
| MR-Pat §3.3 | DomainError pattern; throw with message | `src/domain/color.ts:8-12,88`; `palette-size.ts:14` |
| MR-Pat §4.1 | Vitest AAA; co-located tests; strong asserts | `src/domain/color.test.ts`; `palette-size.test.ts` |
| MR-Pat §6 | Boundary: Color → color.ts; PaletteSize → palette-size.ts | Files match boundary map |
| MR-Pat §7 | No React/DOM; hex always `#RRGGBB`; coverage ≥85% | Proven above |
| MR-Pat §8 | Value Object for Color + PaletteSize | Private ctors + static factories |
| MR-Story | Prefer DomainError in color.ts (no errors.ts); hsl helpers for harmony readiness | No `errors.ts`; `rgbToHsl`/`hslToRgb` exported `color.ts:20,62` |
| MR-Quality | ESLint 0; React-free; tests pass; coverage ≥85% | lint exit 0; tests 27/27; coverage ≥85% |

**AC-row count check**: User ACs **7/7** + Agent ACs **9/9** = all story ACs present with proof. Steps **4/4**. Must Read rows all proven.

### Gate 2 — Negative-Space Check

| Rule | Check (reproducible) | Result |
|------|----------------------|--------|
| No React/DOM in domain | `grep -n "react\\|document\\|window\\|HTMLElement" src/domain/*.ts` | No matches |
| ❌ React components (story OUT) | No new UI from 2.1; `src/ui/` remains story-1.1 stub only | OK |
| ❌ Harmony strategies (3.1) | `test ! -d src/domain/harmony` | No harmony dir |
| ❌ CSS naming (4.1) | No `src/domain/naming/` | Absent |
| ❌ Clipboard | No `src/application` / clipboard ports | Absent |
| ❌ Expanding into `src/ui/**` | Integrator made no UI edits | OK |
| ❌ Separate `errors.ts` | `test ! -f src/domain/errors.ts` | Absent — DomainError colocated |
| No index force-export beyond AC | `src/index.ts` still only ColorPalette stub exports | OK |

### Gate 3 — Contract Consistency

| Producer / contract | Consumer / behavior | Match? |
|---------------------|---------------------|--------|
| Story Step 1: `DomainError(\`Invalid hex: ${input}\`)` | `color.ts:88` + tests expect exact message | ✅ |
| Story Step 1: normalize UPPERCASE `#RRGGBB` | `color.ts:90`; test `#aabbcc` → `#AABBCC` | ✅ |
| Story Step 1: trim then validate | `color.ts:86-88`; test ` #AABBCC ` accepted | ✅ |
| Story: shorthand `#fff`/`#abc` REJECT | Regex `{6}` only; tests reject | ✅ |
| Story Step 2: `Invalid palette size: ${n}` | `palette-size.ts:14`; tests 1/6/3.2 | ✅ |
| Story: PaletteSize imports DomainError from `./color` | `palette-size.ts:1` | ✅ |
| System table: `fromHex('#336699')` → normalized Color | `color.test.ts:11-21` | ✅ |
| System table: missing hash / `#fff` / garbage → DomainError | `color.test.ts:45-79` | ✅ |
| System table: `PaletteSize.from(5)` ok; 1/6/3.2 throw | `palette-size.test.ts` | ✅ |
| HSL ranges doc ↔ implementation ↔ tests | Header comment + `toHsl` + range asserts | ✅ |
| Sibling: component b must not redefine DomainError | Only import; single class in `color.ts:8` | ✅ |
| Public package API | Domain not exported from `index.ts` yet (optional later; AC does not require) | ✅ intentional |

### Gate result

| Gate | Result |
|------|--------|
| Gate 1 Spec Echo | **passed** |
| Gate 2 Negative-Space | **passed** |
| Gate 3 Contract Consistency | **passed** |
| AC covered | **9 / 9** (Agent ACs; User ACs 7/7 also proven) |
| DoD gates | **passed** |
| Lint clean | **true** |
| Coverage (domain) | **90.52%** |

---

## Challenges Encountered

| Challenge | Resolution | Time Spent |
|-----------|------------|------------|
| `@vitest/coverage-v8` not in package.json | Measured coverage via temporary `npm install --no-save @vitest/coverage-v8@2.1.9` (no permanent package.json change required for gate) | — |

## Deviations from Plan

- None for domain API. Did **not** re-export Color/PaletteSize/DomainError from `src/index.ts` — story Files Touched and ACs are domain-only; architecture lists package export as optional later.

## Lessons Learned

1. Domain story integration is mainly suite + DoD proof when `reserved_for_integrator` is empty.
2. Coverage provider may need a one-shot install until a later tooling story pins it.

## Next Steps

- [x] Ready for code review
- [x] Story gates complete — parent aggregator owns `docs/status.md`
- [ ] Story 2.2 / 3.1 may consume Color + PaletteSize (and optionally export from `index.ts`)
