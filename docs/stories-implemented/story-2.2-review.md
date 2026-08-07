# Story Review: 2.2 Color wheel base selection UI

**Story**: Color wheel base selection UI  
**Developer**: STORY-AGENT (atomic component a)  
**BUILDID**: NO-CYCLE | **Epic**: 2 | **Date**: 2026-07-17  
**Status**: DONE — all ACs met; DoD gates passed

---

## What Was Implemented

- Added `react-colorful` to `dependencies` (not peer)
- `ColorWheelBlock` presentational wrapper around `HexColorPicker` (`hex` + `onChange`)
- Upgraded `ColorPalette` from stub to local `Color` state: wheel, `#RRGGBB` readout, swatch-bar slot below
- Invalid / missing `defaultHex` coerces silently to `#FF0000`; invalid picker transients ignored
- Demo passes `defaultHex="#336699"`; public exports remain `ColorPalette` + props type only
- Domain stays React-free

## Files Changed

| File | Change Type | Description |
|------|-------------|-------------|
| `package.json` | Modified | `react-colorful` in `dependencies` |
| `package-lock.json` | Modified | Lockfile for react-colorful |
| `src/ui/ColorWheelBlock.tsx` | New | HexColorPicker wrapper |
| `src/ui/ColorWheelBlock.test.tsx` | New | Wheel presentational tests (2) |
| `src/ui/ColorPalette.tsx` | Modified | Color state + wheel + hex + swatch slot |
| `src/ui/ColorPalette.test.tsx` | Modified | Wheel/hex/coerce/layout tests (10) |
| `demo/App.tsx` | Modified | Passes optional `defaultHex` |
| `docs/stories-implemented/story-2.2-review.md` | New | This review + DoD evidence |

## Patterns Applied

| Pattern | Where Applied | Notes |
|---------|---------------|-------|
| UI → domain import | `ColorPalette.tsx` | `Color.fromHex` / `toHex`; domain pure |
| Thin composition root | `ColorPalette.tsx` | Wires wheel + readout + slot |
| Presentational wheel | `ColorWheelBlock.tsx` | hex strings only; no Color VO |
| Safe default coerce | `initialColor` | try/catch → `#FF0000`; silent |
| react-colorful runtime dep | `package.json` | `dependencies`, not peer |
| Vitest + RTL AAA | `*.test.tsx` | Mocked HexColorPicker; fireEvent |
| Layout contract | DOM order | wheel above `swatch-bar-slot` |

## Testing Summary

- **Unit / component Tests**: **76** total (12 UI story tests + existing domain), all passing
- **Touched UI coverage**: **100%** lines on `ColorPalette.tsx` + `ColorWheelBlock.tsx` (target ≥85%)
- **Lint**: ESLint exit 0

**Test Output**:
```
> color-palette-component@0.1.0 test
> vitest run

 ✓ src/domain/color.test.ts (17 tests)
 ✓ src/domain/palette-size.test.ts (9 tests)
 ✓ src/domain/harmony/analogous.test.ts (9 tests)
 ✓ src/domain/harmony/triadic.test.ts (11 tests)
 ✓ src/domain/harmony/complementary.test.ts (10 tests)
 ✓ src/domain/naming/nearest-name.test.ts (8 tests)
 ✓ src/ui/ColorPalette.test.tsx (10 tests)
 ✓ src/ui/ColorWheelBlock.test.tsx (2 tests)

 Test Files  8 passed (8)
      Tests  76 passed (76)
```

**Coverage Output** (vitest `--coverage`, include UI touched files):
```
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |     100 |      100 |     100 |     100 |
 ColorPalette.tsx  |     100 |      100 |     100 |     100 |
 ColorWheelBlock.tsx |   100 |      100 |     100 |     100 |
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
| U-AC1 | Demo shows interactive color wheel (not stub text) | `src/ui/ColorPalette.tsx:57-66`; `ColorPalette.test.tsx` “shows interactive wheel…”; `demo/App.tsx:6` |
| U-AC2 | Changing wheel updates visible `#RRGGBB` | `src/ui/ColorPalette.tsx:59-68`; test “updates hex readout…” |
| U-AC3 | Every selection yields valid six-digit hex with `#` | `Color.fromHex` + `toHex()`; tests assert `/^#[0-9A-Fa-f]{6}$/` |
| U-AC4 | Invalid starting hex does not crash; safe default | `src/ui/ColorPalette.tsx:36-41`; test “coerces invalid defaultHex…” |
| U-AC5 | Wheel upper; space below for swatch bar | `src/ui/ColorPalette.tsx:57-70`; test “places color wheel above swatch-bar slot” |
| U-AC6 | No login required | No auth; test “without auth gate”; wheel always interactive |
| U-AC7 | Harmony/size/named swatches not required | OUT: no controls / SwatchBar / names |

#### Agent Reference Acceptance Criteria

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| A-AC1 | `package.json` lists `react-colorful` in `dependencies` (not peer) | `package.json:18-20`; peers only react/react-dom |
| A-AC2 | `ColorWheelBlock` uses `HexColorPicker` from react-colorful | `src/ui/ColorWheelBlock.tsx:1,11` |
| A-AC3 | `ColorPalette` maintains base `Color` state on wheel change | `src/ui/ColorPalette.tsx:45,59-64` |
| A-AC4 | Hex readout matches state and `/^#[0-9A-Fa-f]{6}$/` | `src/ui/ColorPalette.tsx:46,67-68`; tests |
| A-AC5 | Invalid `defaultHex` coerces without throw to UI | `src/ui/ColorPalette.tsx:36-41`; tests |
| A-AC6 | Component test: change handler shows updated hex | `src/ui/ColorPalette.test.tsx` “updates hex readout…” |
| A-AC7 | Layout: wheel above swatch-bar slot | `src/ui/ColorPalette.tsx:57-70`; layout test |
| A-AC8 | Domain still has no React imports | Gate 2 grep: no matches in `src/domain` |

#### Numbered Steps

| Step | Requirement | Proof (file:line) |
|------|-------------|-------------------|
| 1 | `npm install react-colorful` → dependencies | `package.json:18-20`; lockfile |
| 2 | Create `ColorWheelBlock` HexColorPicker wrapper | `src/ui/ColorWheelBlock.tsx:1-14` |
| 3 | Upgrade `ColorPalette` state + wheel + hex + slot | `src/ui/ColorPalette.tsx:36-72` |
| 4 | Keep `src/index.ts` exporting ColorPalette (+ props) | `src/index.ts:1-2`; ColorWheelBlock not exported |
| 5 | Component tests default / coerce / onChange | `src/ui/ColorPalette.test.tsx`; `ColorWheelBlock.test.tsx` |
| 6 | Demo wire + dependency present | `demo/App.tsx:6`; `package.json` dependencies |

#### Must Read / Context / reference_requirements

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| MR-SC1 | Select base from wheel → valid `#RRGGBB` | Wheel + `Color.fromHex` + readout |
| MR-FC4 | Invalid hex output unacceptable | Coerce default; ignore bad onChange |
| MR-Roles | `palette:select-base` always interactive; no auth | No auth gate; wheel always wired |
| MR-QG | Coverage ≥85%; ESLint clean | UI coverage 100%; lint exit 0 |
| MR-Arch react-colorful | HexColorPicker for base | `ColorWheelBlock.tsx:1,11` |
| MR-Arch ColorPalette | Orchestrates; wheel above bar; `defaultHex?` | `ColorPalette.tsx` layout + props |
| MR-Arch data flow | Wheel change → base hex updates | `onChange` → `setBase` |
| MR-Pat §1.1 | UI may import domain; domain no React | Import `Color`; Gate 2 clean |
| MR-Pat §1.5 | react-colorful in dependencies | `package.json:18-20` |
| MR-Pat §2 | ColorWheelBlock feature UI under `src/ui/` | Not under primitives |
| MR-Pat §6 | Composition root thin; public exports | `ColorPalette` + `index.ts` |
| MR-Pat §7 | Hex `#RRGGBB`; bar below wheel; no React domain | Proven above |
| MR-UX tokens | surface/text/primary/padding/gap/hex mono 14px | `ColorPalette.tsx:15-34,54` |
| MR-UX loading | No spinner (instant) | No spinner code |
| MR-UX layout | `[wheel, controls deferred, swatch_bar slot]` | Wheel + hex + empty slot |
| MR-OUT | No size/harmony/SwatchBar/copy/Pantone | Gate 2 |
| MR-Ctx 1.1 | Replace stub; keep public export + demo mount | Stub text removed; exports + demo |
| MR-Ctx 2.1 | Use domain `Color.fromHex` / `toHex` | `ColorPalette.tsx:3,38,46,61` |

**AC-row count check**: User ACs **7/7** + Agent ACs **8/8** = all story ACs present with proof. Steps **6/6**. Must Read / reference rows proven.

### Gate 2 — Negative-Space Check

| Rule | Check (reproducible) | Result |
|------|----------------------|--------|
| No React/DOM in domain | `grep -R "react\\|document\\|window\\|HTMLElement" src/domain --include='*.ts'` (excl. tests intent: source) | No matches |
| ❌ Size/harmony controls (3.2) | No `src/ui/controls/` | Absent |
| ❌ SwatchBar names (4.2) | No `src/ui/SwatchBar.tsx` | Absent |
| ❌ Copy/toast (5.1) | No clipboard/toast UI | Absent |
| ❌ Pantone | No Pantone refs in UI | Absent |
| ColorWheelBlock not public | `src/index.ts` exports only ColorPalette | OK |
| react-colorful not in peers | `peerDependencies` = react/react-dom only | OK |
| No spinner for wheel | Instant render | OK |

### Gate 3 — Contract Consistency

| Producer / contract | Consumer / behavior | Match? |
|---------------------|---------------------|--------|
| Step 2: Props `{ hex, onChange }` + `data-testid="color-wheel-block"` | `ColorWheelBlock.tsx:3-11` | ✅ |
| Step 3: coerce → `#FF0000`; `base-hex`; `swatch-bar-slot` | `ColorPalette.tsx:13,36-41,67-70` | ✅ |
| System: `defaultHex="#336699"` → readout `#336699` | Test + demo | ✅ |
| System: onChange `#00FF00` → update | Test “updates hex readout…” | ✅ |
| System: `defaultHex="nope"` → `#FF0000` | Test coerce | ✅ |
| System: invalid picker hex → keep previous | Test “ignores invalid transient…” | ✅ |
| System: repeat same color idempotent | Test “keeps same hex…” | ✅ |
| Domain UPPERCASE `#RRGGBB` policy (2.1) | Readout uses `toHex()` | ✅ |
| Public API: ColorPalette + props; wheel internal | `src/index.ts` | ✅ |
| Demo still imports from `../src` | `demo/App.tsx:1` | ✅ |

### Gate result

| Gate | Result |
|------|--------|
| Gate 1 Spec Echo | **passed** |
| Gate 2 Negative-Space | **passed** |
| Gate 3 Contract Consistency | **passed** |
| AC covered | **8 / 8** (Agent ACs; User ACs 7/7 also proven) |
| DoD gates | **passed** |
| Lint clean | **true** |
| Coverage (touched UI) | **100%** |

---

## Challenges Encountered

| Challenge | Resolution | Time Spent |
|-----------|------------|------------|
| RTL auto-cleanup missing without Vitest globals | Explicit `afterEach(cleanup)` in UI tests | — |
| Accidental `npm install` cwd home | Re-ran install in project; cleaned home pollution | — |

## Deviations from Plan

- None material. Hex readout uses UPPERCASE per domain 2.1 policy (matches `/^#[0-9A-Fa-f]{6}$/`).
- Did not export `ColorWheelBlock` from barrel (story preference).

## Lessons Learned

1. Mock `HexColorPicker` for deterministic onChange coverage without pointer drag simulation.
2. Explicit RTL cleanup is required when Vitest `globals` are off.

## Next Steps

- [x] Ready for code review
- [x] Story gates complete — parent aggregator owns `docs/status.md`
- [ ] Story 3.2 may add size/harmony controls between wheel and swatch-bar slot
