# Story Review: 4.2 SwatchBar with name and hex under wheel

**Story**: SwatchBar with name and hex under wheel  
**Developer**: INTEGRATOR (components a/b by DEV agents)  
**BUILDID**: NO-CYCLE | **Epic**: 4 | **Date**: 2026-07-20  
**Status**: DONE — all ACs met; DoD gates passed

---

## What Was Implemented

- `Swatch` primitive (task a) — chip + name + hex; empty name → `"Custom"`; `data-testid="swatch"`
- `SwatchBar` composite (task b) — `role="list"` / `listitem`; horizontal wrap; 16px gap; margin-top 24px
- Integrator wired `ColorPalette`: `useMemo` maps `colors` → `{ hex, name: resolveColorName|Custom, index }`; renders `<SwatchBar />` below controls; drops `PalettePreview`; `onPaletteChange` emits filled names; preserves wheel/controls/`generatePalette` / DomainError keep-prior from 3.2
- `src/index.ts` exports `ColorPalette`, `ColorPaletteProps`, `SwatchDto` — does **not** export `Swatch` primitive

## Files Changed

| File | Change Type | Description |
|------|-------------|-------------|
| `src/ui/primitives/Swatch.tsx` | New (task a) | Presentational swatch primitive |
| `src/ui/primitives/Swatch.test.tsx` | New (task a) | Primitive unit tests (10) |
| `src/ui/SwatchBar.tsx` | New (task b) | SwatchBar composite |
| `src/ui/SwatchBar.test.tsx` | New (task b) | Composite unit tests (13) |
| `src/ui/ColorPalette.tsx` | Modified | Wire resolveColorName + SwatchBar; drop PalettePreview usage |
| `src/ui/ColorPalette.test.tsx` | Modified | Size N swatches, names filled, layout order (27) |
| `src/index.ts` | Modified | Export `SwatchDto`; keep Swatch internal |
| `docs/stories-implemented/story-4.2-review.md` | New | This review + DoD evidence |

## Patterns Applied

| Pattern | Where Applied | Notes |
|---------|---------------|-------|
| Primitive catalogue (§2) | `Swatch.tsx` | No harmony/clipboard side effects |
| Composite (§2 / §8) | `SwatchBar.tsx` | Maps SwatchDto[] → Swatch |
| Thin composition root (§6) | `ColorPalette.tsx` | Wire generatePalette + resolveColorName → SwatchBar |
| SwatchDto (§3.6) | `onPaletteChange` | `{ hex, name, index }` with names filled |
| Naming use case (4.1) | `resolveColorName` only | Naming modules untouched |
| Vitest + RTL AAA | `ColorPalette.test.tsx` | Sizes 2–5, layout, callback names |

## Testing Summary

- **Full suite**: **195** passed / **195** total
- **Coverage** (vitest `--coverage` v8): **96.78%** statements overall (≥85%); ColorPalette **98.54%**, SwatchBar **100%**, Swatch **100%**
- **Lint**: ESLint exit 0

**Test Output**:
```
> color-palette-component@0.1.0 test
> vitest run

 ✓ src/ui/ColorPalette.test.tsx (27 tests)
 ✓ src/ui/primitives/Swatch.test.tsx (10 tests)
 ✓ src/ui/SwatchBar.test.tsx (13 tests)
 … (other suite files)

 Test Files  17 passed (17)
      Tests  195 passed (195)
```

**Coverage Output** (vitest `--coverage`):
```
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   96.78 |     92.4 |   94.44 |   96.78 |
 ColorPalette.tsx  |   98.54 |    93.93 |     100 |   98.54 | 129-130
 SwatchBar.tsx     |     100 |      100 |     100 |     100 |
 Swatch.tsx        |     100 |      100 |     100 |     100 |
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
| U-AC1 | Swatch bar appears below wheel and below size/harmony controls | `ColorPalette.tsx:156-178`; test “layout order is wheel → controls → swatch bar” |
| U-AC2 | Bar shows exactly as many swatches as selected size | `ColorPalette.tsx:133-141,178`; `it.each([2,3,4,5])` + size 2/3 tests |
| U-AC3 | Each swatch shows color sample, non-empty name, `#RRGGBB` | `Swatch.tsx:68-78`; `expectSwatchesLabeled` in `ColorPalette.test.tsx` |
| U-AC4 | Changing size, harmony, or base color refreshes the bar | Tests: size click → length; “mode switch regenerates swatches…”; “wheel change regenerates swatches…” |
| U-AC5 | Missing name or hex on any swatch is unacceptable | `nameForHex` `ColorPalette.tsx:92-98`; Swatch fallback `Swatch.tsx:54-56`; labeled swatch asserts |
| U-AC6 | Copy buttons optional (5.1) | No CopyButton render in ColorPalette/SwatchBar; grep negative-space below |

#### Agent Reference Acceptance Criteria

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| A-AC1 | `Swatch` + `SwatchBar` exist per patterns paths | `src/ui/primitives/Swatch.tsx`; `src/ui/SwatchBar.tsx` |
| A-AC2 | DOM order: wheel, then controls, then swatch bar | `ColorPalette.tsx:156-178`; layout order test |
| A-AC3 | `getAllByTestId('swatch')` length equals selected size | `it.each([2,3,4,5])` + size 4/5 named swatch tests |
| A-AC4 | Each swatch has name text + hex text non-empty | `expectSwatchesLabeled`; Swatch name/hex testids |
| A-AC5 | `onPaletteChange` emits `{ hex, name, index }[]` with names filled | `ColorPalette.tsx:143-145`; test “calls onPaletteChange with hex, filled name, and index” |
| A-AC6 | Tests for size 5 → 5 swatches with hex pattern | Test “renders named swatches under the wheel for size 5” |
| A-AC7 | No blank names (fallback `"Custom"` only if needed) | `ColorPalette.tsx:92-98`; test “uses Custom name when resolveColorName fails”; `Swatch.tsx:54-56` |

#### Numbered Steps

| Step | Requirement | Proof (file:line) |
|------|-------------|-------------------|
| 1 | Implement `Swatch.tsx` (chip, name, hex, `data-testid="swatch"`) | `Swatch.tsx:59-80` |
| 2 | Implement `SwatchBar.tsx` (`role="list"`, items `role="listitem"`) | `SwatchBar.tsx:34-52` |
| 3 | Wire ColorPalette: useMemo map + resolveColorName + SwatchBar below controls | `ColorPalette.tsx:133-141,178` |
| 4 | Drop duplicate PalettePreview usage | No `PalettePreview` import/render in `ColorPalette.tsx`; layout test asserts `queryByTestId('palette-preview')` absent |
| 5 | Component tests (size 4 named swatches under wheel) | Test “renders named swatches under the wheel for size 4” |

#### Design Tokens / Quality / Must-Read refs

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| DT-chip-border | Chip border `#E0E0E0` | `Swatch.tsx:11,32` |
| DT-name | Name text `#212121`, 14px weight 500 | `Swatch.tsx:12,38-44` |
| DT-hex | Hex `#757575`, 12–14px | `Swatch.tsx:13,46-51` |
| DT-surface | Surface `#FFFFFF` | `Swatch.tsx:10,22`; card `ColorPalette.tsx:33` |
| DT-gap | 16px between swatches; 8px inside stack; bar margin-top 24px | `SwatchBar.tsx:16-24`; `Swatch.tsx:14,21` |
| DT-chip-size | ~48–64px square | `Swatch.tsx:15,29-30` |
| SC-4 | Swatch bar under color wheel | `ColorPalette.tsx:156-178`; ui-ux stack `[wheel, controls, swatch_bar]` |
| SC-5 / FC-2 | Name + hex on every swatch | Swatch render + labeled asserts |
| FC-1 | Size N → N swatches | size matrix tests |
| ui-ux | `swatch_bar: horizontal_wrap`; max ~560 | `SwatchBar.tsx:19-31`; card `maxWidth: 560` `ColorPalette.tsx:38` |
| 01-patterns §2 | Swatch primitive; SwatchBar composite | paths above |
| 01-patterns §3.6 | SwatchDto + onPaletteChange | `ColorPalette.tsx:19,25,143-145` |
| Q-eslint | ESLint 0 | lint exit 0 above |
| Q-coverage | ≥85% | 96.78% overall; story files ≥98% |
| Q-a11y | list roles | `SwatchBar.tsx:39,45` |
| SYS-size5 | Size 5 + valid base → 5 swatches name+hex | size 5 test |
| SYS-harmony | Change harmony → bar re-renders | mode switch test |
| SYS-resolve-fail | Non-empty fallback `"Custom"` | `ColorPalette.tsx:96-97`; Custom fallback test |
| 3.2 preserve | Wheel/controls/size/harmony/generatePalette | `ColorPalette.tsx:108-131,156-172` |
| 4.1 call-only | Call `resolveColorName` only; no naming module edits | import `ColorPalette.tsx:10`; `git status` clean on naming |

---

### Gate 2 — Negative-Space Check

Reproducible checks (run from repo root):

```bash
# No clipboard / CopyButton / toast / PalettePreview in ColorPalette
grep -nE 'navigator\.clipboard|CopyButton|toast|PalettePreview' src/ui/ColorPalette.tsx
# → (no matches)

# No clipboard write in SwatchBar
grep -nE 'navigator\.clipboard|CopyButton|toast' src/ui/SwatchBar.tsx
# → (no matches)

# Swatch not exported from public entry
grep -nE 'export \{ Swatch|export \{Swatch' src/index.ts
# → (no matches); exports only ColorPalette + ColorPaletteProps + SwatchDto

# No drag-reorder
grep -nEi 'drag|reorder|sortable' src/ui/ColorPalette.tsx src/ui/SwatchBar.tsx src/ui/primitives/Swatch.tsx
# → (no matches)

# Naming modules not edited by integrator
git status --short -- src/domain/naming src/application/resolve-color-name.ts
# → (empty / clean)
```

OUT constraints satisfied: ❌ Copy/toast (5.1); ❌ drag-reorder; ❌ Swatch public export; ❌ naming reimplementation.

---

### Gate 3 — Contract Consistency

| Producer / Schema | Consumer / Behavior | Match? |
|-------------------|---------------------|--------|
| `generatePalette` → `Color[]` | `swatches` useMemo maps each `c.toHex()` | Yes — `ColorPalette.tsx:117-141` |
| `resolveColorName(hex)` → non-empty string \| throw | `nameForHex` → name or `"Custom"` | Yes — `92-98` |
| `SwatchDto { hex, name, index }` | `onPaletteChange(swatches)` | Yes — `143-145`; test filled names |
| `SwatchBarProps.items: { hex, name, index }[]` | `<SwatchBar items={swatches} />` | Yes — `178`; `SwatchBar.tsx:5-14` |
| `SwatchProps { hex, name }` | SwatchBar passes `hex`/`name` per item | Yes — `SwatchBar.tsx:48` |
| Size control N | `getAllByTestId('swatch')` length N | Yes — size matrix tests |
| ui-ux stack `[wheel, controls, swatch_bar]` | DOM order wheel → controls → SwatchBar | Yes — layout test; no silent preview duplicate |
| Public API §3.6 `SwatchDto` | Exported from `src/index.ts` | Yes — `index.ts:2`; Swatch kept internal |

No silent empty `name: ''` (3.2 placeholder removed). Resolve failure is intentional `"Custom"`, not silent ignore.

---

### Sign-off

Gates 1–3 run and passed. Story **4.2** ✅ Done.
