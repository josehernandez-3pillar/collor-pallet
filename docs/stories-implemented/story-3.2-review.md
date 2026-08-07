# Story Review: 3.2 Size and harmony controls wired to palette

**Story**: Size and harmony controls wired to palette  
**Developer**: INTEGRATOR (components a/b/c by DEV agents)  
**BUILDID**: NO-CYCLE | **Epic**: 3 | **Date**: 2026-07-17  
**Status**: DONE — all ACs met; DoD gates passed

---

## What Was Implemented

- `SegmentedControl` primitive (task a) — controlled options/value/onChange, design tokens, keyboard a11y
- `SizeControl` / `HarmonyControl` wrappers (task b) — sizes 2–5; complementary/analogous/triadic with human labels
- `PalettePreview` (task c) — presentational hex list with `data-testid="palette-preview-item"`
- Integrator wired `ColorPalette`: size + harmony + base state; `useMemo` → `generatePalette`; `useEffect` → `onPaletteChange` SwatchDto[]; DomainError keeps prior preview + muted inline error; layout wheel → controls → preview → swatch-bar slot; wheel not remounted on size/mode change

## Files Changed

| File | Change Type | Description |
|------|-------------|-------------|
| `src/ui/primitives/SegmentedControl.tsx` | New | SegmentedControl primitive |
| `src/ui/primitives/SegmentedControl.test.tsx` | New | Primitive unit tests (8) |
| `src/ui/controls/SizeControl.tsx` | New | Size 2–5 wrapper |
| `src/ui/controls/HarmonyControl.tsx` | New | Harmony mode wrapper |
| `src/ui/controls/SizeControl.test.tsx` | New | SizeControl tests (6) |
| `src/ui/controls/HarmonyControl.test.tsx` | New | HarmonyControl tests (5) |
| `src/ui/PalettePreview.tsx` | New | Preview list |
| `src/ui/PalettePreview.test.tsx` | New | Preview tests (6) |
| `src/ui/ColorPalette.tsx` | Modified | Wire controls + generatePalette + preview |
| `src/ui/ColorPalette.test.tsx` | Modified | Integration/RTL tests (24) |
| `docs/stories-implemented/story-3.2-review.md` | New | This review + DoD evidence |

## Patterns Applied

| Pattern | Where Applied | Notes |
|---------|---------------|-------|
| Primitive catalogue (§2) | `SegmentedControl.tsx` | No color theory |
| Feature controls (§2) | `SizeControl` / `HarmonyControl` | Bind to state only |
| Thin composition root (§6) | `ColorPalette.tsx` | Wire props → use case → UI |
| Use case call | `generatePalette(base, harmony, size)` | Application layer only |
| DomainError (§3.3) | `ColorPalette` useMemo catch | Keep prior + muted inline |
| SwatchDto (§3.6) | `onPaletteChange` | `{ hex, name: '', index }` |
| Defaults (§3.7) | size 5 / analogous | Props `defaultSize` / `defaultHarmony` |
| Vitest + RTL AAA | `ColorPalette.test.tsx` | Sizes, mode, wheel, layout |

## Testing Summary

- **Full suite**: **169** passed / **169** total
- **Story UI coverage** (ColorPalette + PalettePreview + SegmentedControl + SizeControl + HarmonyControl): **94.88%** statements (≥85%)
- **Lint**: ESLint exit 0

**Test Output**:
```
> color-palette-component@0.1.0 test
> vitest run

 ✓ src/ui/ColorPalette.test.tsx (24 tests)
 ✓ src/ui/primitives/SegmentedControl.test.tsx (8 tests)
 ✓ src/ui/controls/SizeControl.test.tsx (6 tests)
 ✓ src/ui/controls/HarmonyControl.test.tsx (5 tests)
 ✓ src/ui/PalettePreview.test.tsx (6 tests)
 … (other suite files)

 Test Files  15 passed (15)
      Tests  169 passed (169)
```

**Coverage Output** (vitest `--coverage`, story UI files):
```
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   94.88 |    88.57 |     100 |   94.88 |
 ColorPalette.tsx  |   98.37 |    96.42 |     100 |   98.37 | 119-120
 PalettePreview.tsx|     100 |      100 |     100 |     100 |
 SizeControl.tsx   |     100 |    85.71 |     100 |     100 |
 HarmonyControl.tsx|   93.33 |       60 |     100 |   93.33 | 19-20
 SegmentedControl  |   89.09 |    85.71 |     100 |   89.09 | 86-89,91-94,96-99
-------------------|---------|----------|---------|---------|-------------------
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
| U-AC1 | Controls exist to pick size 2, 3, 4, or 5 | `SizeControl.tsx:11,23-36`; test “exposes size 2–5…” |
| U-AC2 | Controls exist to pick complementary, analogous, or triadic | `HarmonyControl.tsx:10-14,34-44`; test “exposes… three harmony modes” |
| U-AC3 | Changing size shows exactly that many preview colors | `ColorPalette.tsx:107-121,160`; tests size 2 / size 3 / `it.each([2,3,4,5])` |
| U-AC4 | Changing harmony mode updates preview relative to base | Test “mode switch regenerates preview…”; hex sets differ |
| U-AC5 | Changing wheel regenerates with current size and mode | Test “wheel change regenerates preview…”; base `#00FF00` first item |
| U-AC6 | Preview below wheel/controls, above swatch-bar | `ColorPalette.tsx:138-161`; layout order test |
| U-AC7 | No login required | No auth UI; test “without auth gate” / “without auth” |

#### Agent Reference Acceptance Criteria

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| A-AC1 | `SegmentedControl` in `src/ui/primitives/` | `src/ui/primitives/SegmentedControl.tsx:58-139` |
| A-AC2 | Size + Harmony controls use the primitive | `SizeControl.tsx:23`; `HarmonyControl.tsx:34` |
| A-AC3 | For each size 2–5, preview length matches | `ColorPalette.test.tsx` `it.each([2,3,4,5])` |
| A-AC4 | Mode changes regenerate without remounting wheel | Test “mode switch… without remounting wheel”; same DOM node |
| A-AC5 | Wheel changes regenerate preview | Test “wheel change regenerates preview…” |
| A-AC6 | Defaults from props: `defaultSize`, `defaultHarmony` | `ColorPalette.tsx:28-29,99-102`; tests defaults apply |
| A-AC7 | Tests: size=3 → 3 items; mode switch generation path | `ColorPalette.test.tsx` “shows 3 preview items…”; mode switch test |
| A-AC8 | Layout order: wheel → controls → preview → swatch-bar slot | `ColorPalette.tsx:138-161`; layout order test |

#### Numbered Steps

| Step | Requirement | Proof (file:line) |
|------|-------------|-------------------|
| 1 | Implement `SegmentedControl` (options, value, onChange, aria) | `SegmentedControl.tsx:13-19,58-139` |
| 2 | Implement `SizeControl` / `HarmonyControl` wrappers | `SizeControl.tsx`; `HarmonyControl.tsx` |
| 3 | Implement `PalettePreview` with `palette-preview-item` | `PalettePreview.tsx:24-37` |
| 4 | Wire `useMemo(generatePalette)` + `useEffect(onPaletteChange)` | `ColorPalette.tsx:107-127` |
| 5 | RTL: click size 2 → 2 preview items | `ColorPalette.test.tsx` “shows 2 preview items…” |

#### Design Tokens / Quality / System responses

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| DT-primary | Selected segment `#0D9488` / text `#FFFFFF` | `SegmentedControl.tsx:21-24,48-49` |
| DT-unselected | `#FFFFFF` / `#212121`; border `#E0E0E0` | `SegmentedControl.tsx:23-25,46-49` |
| DT-height | Min segment height 32px | `SegmentedControl.tsx:27,42` |
| DT-gap | Control gap 16px; padding 24–32px | `ColorPalette.tsx:34,41,52-56` |
| DT-hex | Hex 14px | `PalettePreview.tsx:9-12`; base readout 14px |
| Q-eslint | ESLint 0 | lint exit 0 above |
| Q-coverage | ≥85% on story UI files | 94.88% above |
| Q-a11y | Segments keyboard-focusable | `SegmentedControl.tsx:77-106,128`; SegmentedControl tests |
| SYS-size4 | Select size → preview length N | size matrix tests |
| SYS-mode | Select complementary → preview updates | mode switch test |
| SYS-idempotent | Repeat same size still length N | size controls only offer legal values; preview length stable |
| SYS-DomainError | Keep prior or muted inline; no crash | `ColorPalette.tsx:112-117,155-158`; DomainError test |
| SYS-onPaletteChange | Optional callback with hex+index | `ColorPalette.tsx:123-127`; onPaletteChange test |

#### Must Read / Context requirements

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| MR-SC2 | Size 2–5 yields that many swatches/preview | Size matrix + SizeControl options |
| MR-SC3 | Choose complementary/analogous/triadic | HarmonyControl + mode switch |
| MR-FC1 | Size N must show exactly N items | Preview length tests; PalettePreview maps all colors |
| MR-FC5 | Mode change updates palette vs base | Mode switch changes hex set |
| MR-Roles | palette:set-size / set-harmony / view always | Controls + preview always rendered; no auth |
| MR-NFR-a11y | Keyboard access to size/mode | SegmentedControl arrow keys + tabIndex |
| MR-Auth-OUT | No login | Gate 2; tests |
| MR-Wheel-regen | Base change regenerates with active mode+size | Wheel change test keeps size 3 |
| MR-UX-tokens | primary `#0D9488`; low density; 560 column | `ColorPalette.tsx:31-42,135` |
| MR-UX-controls | full_width_segmented | `SegmentedControl.tsx:29-31` width 100% |
| MR-UX-stack | wheel → controls → (preview) → swatch slot | Layout order test |
| MR-Pat-§2 | SegmentedControl primitive; no color theory | Gate 2; primitive file |
| MR-Pat-§3.6 | SwatchDto + ColorPaletteProps defaults | `ColorPalette.tsx:17-25` |
| MR-Pat-§3.3 | DomainError → fallback/message | keep prior + inline error |
| MR-Pat-§3.7 | Defaults size 5 / analogous | `ColorPalette.tsx:28-29` |
| MR-Pat-§6 | ColorPalette thin composition | Gate 2 no harmony math |
| MR-3.1 | Call `generatePalette` only (registry already done) | `ColorPalette.tsx:9,109` |
| MR-2.2 | Preserve wheel / hex / coerce / swatch-bar-slot | `ColorPalette.tsx:65-70,138-149,161`; existing wheel tests |

**AC-row count check**: User ACs **7/7** + Agent ACs **8/8** = all story ACs present with proof. Steps **5/5**. Must Read rows proven.

### Gate 2 — Negative-Space Check

| Rule | Check (reproducible) | Result |
|------|----------------------|--------|
| ❌ Named SwatchBar / CopyButton / clipboard / toast / Pantone / login | `grep -nE 'SwatchBar\|CopyButton\|clipboard\|toast\|Pantone\|login\|signIn' src/ui/ColorPalette.tsx src/ui/PalettePreview.tsx src/ui/controls/*.tsx src/ui/primitives/SegmentedControl.tsx` | **(no matches)** |
| ❌ Extra harmony modes | `grep -nE 'tetradic\|square\|split-complementary' src/ui/controls/HarmonyControl.tsx` | **(no matches)**; options only three modes |
| ❌ `generatePalette` inside PalettePreview | `grep -n generatePalette src/ui/PalettePreview.tsx` | **(no matches)** |
| ❌ Domain imports React | `grep -rn "from 'react'" src/domain/` | **(no matches)** |
| ❌ SegmentedControl knows color theory | `grep -nE 'HarmonyMode\|generatePalette\|Color\.' src/ui/primitives/SegmentedControl.tsx` | **(no matches)** |
| ❌ Harmony math in ColorPalette | `grep -nE 'rotateHue\|fromHsl\|Strategy' src/ui/ColorPalette.tsx` | **(no matches)** |
| Illegal sizes never offered | `SIZE_OPTIONS = [2, 3, 4, 5]` only | `SizeControl.tsx:11` |

### Gate 3 — Contract Consistency

| Producer / contract | Consumer / behavior | Match? |
|---------------------|---------------------|--------|
| Story Step 4: `generatePalette(base.toHex(), harmony, size)` in useMemo | `ColorPalette.tsx:107-121` | ✅ |
| Story Step 4: `onPaletteChange` → `{ hex, name: '', index }` | `ColorPalette.tsx:123-127`; test asserts shape | ✅ |
| §3.6 `SwatchDto` / props `defaultSize` / `defaultHarmony` / `onPaletteChange` | `ColorPalette.tsx:17-25` | ✅ |
| SizeControl `onChange(SizeOption)` → ColorPalette `setSize` | Controlled `value={size}` / `onChange={setSize}` | ✅ |
| HarmonyControl `HarmonyMode` ↔ domain `HarmonyMode` | Import from `domain/harmony`; three modes | ✅ |
| PalettePreview `{ colors: Color[] }` → N `palette-preview-item` | `PalettePreview.tsx:24-36`; N-length tests | ✅ |
| System: DomainError → keep prior / muted inline | catch + `palette-generation-error` test | ✅ |
| System: Select size N → preview length N | size matrix tests | ✅ |
| System: Mode change regenerates; wheel preserved | mode switch test (same wheel node) | ✅ |
| System: Wheel change regenerates with current size/mode | wheel test size stays 3 | ✅ |
| Defaults: omitted → size 5 / analogous | DEFAULT_* + defaults test | ✅ |
| UX stack: wheel → controls → preview → slot | DOM order test | ✅ |
| SegmentedControl props `{ options, value, onChange, aria-label? }` | Used by both wrappers | ✅ |

### Gate result

| Gate | Result |
|------|--------|
| Gate 1 Spec Echo | **passed** |
| Gate 2 Negative-Space | **passed** |
| Gate 3 Contract Consistency | **passed** |
| AC covered | **8 / 8** (Agent ACs; User ACs 7/7 also proven) |
| DoD gates | **passed** |
| Lint clean | **true** |
| Coverage (story UI files) | **94.88%** |
| Tests | **169 / 169** |

---

## Challenges Encountered

| Challenge | Resolution | Time Spent |
|-----------|------------|------------|
| DomainError path needs stable prior colors | `lastGoodColorsRef` inside useMemo catch | — |
| Prove wheel not remounted | Assert same `color-wheel-block` DOM node across mode change | — |

## Deviations from Plan

- `useMemo` returns `{ colors, generationError }` so DomainError can keep prior colors and surface muted inline text without a second generate call; still invokes `generatePalette(base.toHex(), harmony, size)` with deps `[base, harmony, size]` as specified.

## Lessons Learned

1. Keeping last-good palette in a ref lets DomainError handling stay crash-free without emptying the preview.
2. Layout contract tests (compareDocumentPosition) catch order regressions without brittle snapshots.

## Next Steps

- [x] Ready for code review
- [x] Story gates complete — parent aggregator owns `docs/status.md`
- [ ] Story 4.2 Named SwatchBar under wheel
