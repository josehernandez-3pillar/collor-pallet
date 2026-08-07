# Story Review: 5.1 Copy hex to clipboard with toast feedback

**Story**: Copy hex to clipboard with toast feedback  
**Developer**: INTEGRATOR (components a/b/c by DEV agents)  
**BUILDID**: NO-CYCLE | **Epic**: 5 | **Date**: 2026-07-20  
**Status**: DONE — all ACs met; DoD gates passed

---

## What Was Implemented

- Task a — `ClipboardPort`, `browserClipboard`, `copyHex` (+ unit tests with mock port)
- Task b — `CopyButton`, `InlineFeedback`, controlled `Toast` (top-right tokens)
- Task c — `Swatch`/`SwatchBar` wire `onCopy` → `CopyButton` (`data-testid="copy-hex"`)
- Integrator — `ColorPalette` injects `clipboard` (default `browserClipboard`), `handleCopy` via `copyHex`, success/error toasts (~2s dismiss), optional `onCopy` callback; RTL mock-clipboard tests

## Files Changed

| File | Change Type | Description |
|------|-------------|-------------|
| `src/application/ports/clipboard.ts` | New (task a) | ClipboardPort interface |
| `src/infrastructure/clipboard-browser.ts` | New (task a) | browserClipboard adapter |
| `src/application/copy-hex.ts` | New (task a) | copyHex use case |
| `src/application/copy-hex.test.ts` | New (task a) | Mock-port unit tests (4) |
| `src/ui/primitives/CopyButton.tsx` | New (task b) | Lucide-outlined copy control ≥32px |
| `src/ui/primitives/CopyButton.test.tsx` | New (task b) | Button unit tests |
| `src/ui/primitives/InlineFeedback.tsx` | New (task b) | Success/error feedback styles |
| `src/ui/Toast.tsx` | New (task b) | Controlled toast host (fixed top-right) |
| `src/ui/Toast.test.tsx` | New (task b) | Toast unit tests |
| `src/ui/primitives/Swatch.tsx` | Modified (task c) | Optional `onCopy` → CopyButton |
| `src/ui/SwatchBar.tsx` | Modified (task c) | Forwards `onCopy(hex)` per item |
| `src/ui/primitives/Swatch.test.tsx` | Modified (task c) | Copy affordance tests |
| `src/ui/SwatchBar.test.tsx` | Modified (task c) | onCopy forwarding tests |
| `src/ui/ColorPalette.tsx` | Modified (integrator) | Wire clipboard + toast + SwatchBar onCopy |
| `src/ui/ColorPalette.test.tsx` | Modified (integrator) | Mock clipboard success/error/repeat paths |
| `docs/stories-implemented/story-5.1-review.md` | New | This review + DoD evidence |

## Patterns Applied

| Pattern | Where Applied | Notes |
|---------|---------------|-------|
| Port/Adapter §3.2 | clipboard.ts / clipboard-browser.ts / copy-hex.ts | Application never calls `navigator` |
| Error handling §3.3 | ColorPalette handleCopy catch | Error toast; hex remains visible |
| Props contract §3.6 | `onCopy?`, `clipboard?`, `debug?` | Injectable port for tests |
| Primitives §2 | CopyButton, InlineFeedback/Toast, Swatch | No clipboard inside primitives |
| Thin composition root §6 | ColorPalette | Wire use case → SwatchBar → Toast |
| Vitest + RTL AAA | ColorPalette.test.tsx | Mock ClipboardPort resolve/reject |

## Testing Summary

- **Full suite**: **228** passed / **228** total
- **Coverage** (vitest `--coverage` v8): **96.98%** statements overall (≥85%); `copy-hex.ts` **100%**; `ColorPalette.tsx` **97.84%**; `Toast.tsx` **100%**; `CopyButton.tsx` **100%**
- **Lint**: ESLint exit 0

**Test Output**:
```
> color-palette-component@0.1.0 test
> vitest run

 ✓ src/ui/ColorPalette.test.tsx (32 tests)
 ✓ src/application/copy-hex.test.ts (4 tests)
 ✓ src/ui/Toast.test.tsx (9 tests)
 ✓ src/ui/primitives/CopyButton.test.tsx (9 tests)
 ✓ src/ui/primitives/Swatch.test.tsx (14 tests)
 ✓ src/ui/SwatchBar.test.tsx (15 tests)
 … (other suite files)

 Test Files  20 passed (20)
      Tests  228 passed (228)
```

**Coverage Output** (vitest `--coverage`):
```
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   96.98 |    93.08 |   93.65 |   96.98 |
 copy-hex.ts       |     100 |      100 |     100 |     100 |
 ColorPalette.tsx  |   97.84 |    93.33 |     100 |   97.84 | 147-148,167-168
 Toast.tsx         |     100 |      100 |     100 |     100 |
 CopyButton.tsx    |     100 |      100 |     100 |     100 |
 Swatch.tsx        |     100 |      100 |     100 |     100 |
 SwatchBar.tsx     |     100 |      100 |     100 |     100 |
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
| U-AC1 | Each swatch has a clear copy action | `Swatch.tsx:81`; `SwatchBar.tsx:52`; ColorPalette passes `onCopy={handleCopy}` `ColorPalette.tsx:239`; test “exposes copy controls per swatch without login” |
| U-AC2 | Successful copy puts the exact displayed hex on the clipboard | `handleCopy` → `copyHex(Color.fromHex(swatchHex), clipboard)` `ColorPalette.tsx:195-200`; `copy-hex.ts:13-18`; test “shows success toast after copy…” asserts `writes === [firstHex]` |
| U-AC3 | A success toast appears (top-right) including the copied hex | `showToast(\`Copied ${swatchHex}\`, 'success')` `ColorPalette.tsx:199`; Toast fixed top-right `Toast.tsx:13-17`; test asserts toast text + `data-variant="success"` |
| U-AC4 | If copy fails, error toast appears and hex remains visible | catch → `showToast('Could not copy to clipboard', 'error')` `ColorPalette.tsx:201-203`; test “shows error toast when clipboard rejects…” |
| U-AC5 | Repeating copy on the same swatch still works | Test “repeating copy on the same swatch still works” → `writes === [hex, hex]` |
| U-AC6 | No login required | No auth gate in `ColorPalette.tsx`; tests assert no login/sign-in text |

#### Agent Reference Acceptance Criteria

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| A-AC1 | Port + browser adapter + `copyHex` use case with unit tests (mock port) | `clipboard.ts:5-7`; `clipboard-browser.ts:8-12`; `copy-hex.ts:13-18`; `copy-hex.test.ts` (4/4) |
| A-AC2 | Each swatch exposes copy control (`data-testid="copy-hex"`) | `CopyButton.tsx:62`; rendered when `onCopy` set `Swatch.tsx:81` |
| A-AC3 | Success path shows toast containing the hex | `ColorPalette.tsx:199`; success toast RTL test |
| A-AC4 | Failure path shows error toast; component does not crash | `ColorPalette.tsx:201-203`; reject RTL test keeps `color-palette` mounted |
| A-AC5 | Component test with mock clipboard resolves/rejects | `ColorPalette.test.tsx` describe “ColorPalette copy hex + toast” |
| A-AC6 | Hex text remains visible regardless of copy outcome | Success + failure tests assert `swatch-hex` unchanged |
| A-AC7 | Application layer has no direct `navigator` reference | `grep navigator src/application` → comment only in `copy-hex.ts:3`; no call site |

#### Numbered Steps

| Step | Requirement | Proof (file:line) |
|------|-------------|-------------------|
| 1 | Add port + adapter + use case + unit tests with mock port | Task a files + `copy-hex.test.ts` |
| 2 | Add `CopyButton` and `Toast` (controlled `message` + `variant`) | `CopyButton.tsx`; `Toast.tsx:7-11,20-37` |
| 3 | Extend `Swatch` with `onCopy?: () => void` rendering CopyButton | `Swatch.tsx:8,81` |
| 4 | ColorPalette: inject clipboard; handleCopy try/catch toasts; pass onCopy; optional onCopy callback | `ColorPalette.tsx:34,119,195-205,239-240` |
| 5 | RTL tests with mock port | `ColorPalette.test.tsx` copy describe block |

#### Design Tokens / Quality / Must-Read refs

| # | Requirement | Proof (file:line) |
|---|-------------|-------------------|
| DT-success | Success toast bg `#4CAF50` | `InlineFeedback.tsx:13,50` |
| DT-error | Error `#F44336` | `InlineFeedback.tsx:14,50` |
| DT-elevation | Toast elevation 8 | `InlineFeedback.tsx:15,54` |
| DT-position | Toast 16px from top/right | `Toast.tsx:13-16` |
| DT-dismiss | ~2s dismiss | `TOAST_DISMISS_MS = 2000` `ColorPalette.tsx:40,187-190`; dismiss test |
| DT-type | 14px toast text | `InlineFeedback.tsx:22` |
| DT-icon | Lucide Copy outlined on button | `CopyButton.tsx:30-51` (`data-lucide="copy"`, stroke only) |
| DT-touch | CopyButton min 32px | `CopyButton.tsx:9,15-18` |
| SC-6 | Hex copyable exact `#RRGGBB` | `copyHex` writes `color.toHex()`; success test equals displayed hex |
| Feature Copy Hex | Copy action + exact hex + feedback | U-AC1–3 proofs |
| Roles `palette:copy-hex` | No auth; clipboard may deny → error toast | U-AC4/U-AC6; RBAC table N/A auth |
| ui-ux | `toast.position top_right`; `toast_copied_hex`; SwatchBar > Swatch > CopyButton | Toast positioning; component tree wiring |
| 01-patterns §3.2 | DO Port/Adapter; DON'T navigator in application | A-AC1/A-AC7 |
| 01-patterns §3.3 | Catch clipboard failure in UI | `ColorPalette.tsx:201-203` |
| 01-patterns §3.6 | `onCopy?: (hex: string) => void` | `ColorPalette.tsx:32` |
| 01-patterns §4.2 | Inject fake clipboard in ColorPalette tests | `clipboard` prop + mock port tests |
| Q-eslint | ESLint 0 | lint exit 0 above |
| Q-coverage | ≥85% | 96.98% overall |
| Q-no-secrets | No secrets logged | No clipboard content logging; optional `debug` logs mode/size/baseHex only `ColorPalette.tsx:165-168` |
| Preserve 4.2 | Wheel/controls/swatch bar remain | Layout + size/harmony tests still pass |

---

### Gate 2 — Negative-Space Check

Reproducible checks (run from repo root):

```bash
# Application must NOT call navigator
grep -nE 'navigator' src/application --include='*.ts'
# → only comment in copy-hex.ts:3 (never navigator)

# navigator.clipboard only in browser adapter
grep -rn 'navigator\.clipboard' src/ --include='*.ts' --include='*.tsx' | grep -v clipboard-browser
# → (no matches)
# Positive: src/infrastructure/clipboard-browser.ts:10

# OUT: no copy history / copy-name feature
grep -rnE 'copyHistory|copiedColors|Copy name' src/ || true
# → (no matches)

# OUT: no login gate on ColorPalette
grep -nEi 'login|sign.in|authRequired' src/ui/ColorPalette.tsx || true
# → (no matches)

# OUT: no 5.2 npm polish edits required here (README/tsup not touched by integrator)
git status --short -- README.md tsup.config.ts
# → (empty for this story’s integrator writes)
```

OUT constraints satisfied: ❌ npm package README/tsup polish (5.2); ❌ History of copied colors; ❌ Copy name instead of hex; ❌ login required.

---

### Gate 3 — Contract Consistency

| Producer / Schema | Consumer / Behavior | Match? |
|-------------------|---------------------|--------|
| `ClipboardPort.writeText(text): Promise<void>` | `browserClipboard` / mock ports implement same signature | Yes — `clipboard.ts:5-7`; `clipboard-browser.ts:8-12` |
| `copyHex(color, clipboard)` writes `color.toHex()` | `handleCopy` passes `Color.fromHex(swatchHex)` + injected port | Yes — `copy-hex.ts:17`; `ColorPalette.tsx:198` |
| Displayed `swatch-hex` text | Clipboard write equals that string on success | Yes — success RTL test |
| Success → toast `Copied ${hex}` | Toast `message` + `variant='success'` | Yes — `199`, `240` |
| Failure → toast `Could not copy to clipboard` | Toast `variant='error'`; `onCopy` not called | Yes — `201-203`; reject test |
| `SwatchBar.onCopy?: (hex) => void` | ColorPalette passes `handleCopy` | Yes — `239`; `SwatchBar.tsx:13,52` |
| `Swatch.onCopy?: () => void` | SwatchBar wraps `() => onCopy(item.hex)` | Yes — `SwatchBar.tsx:52`; `Swatch.tsx:81` |
| Optional host `onCopy?.(hex)` | Called only after successful write | Yes — `200` after await; not in catch |
| Toast controlled API `{ message, variant }` | ColorPalette owns state + ~2s dismiss | Yes — `126-129`, `180-190`, `240` |
| ui-ux toast top_right | `position:fixed; top:16; right:16` | Yes — `Toast.tsx:13-16` |

No silent clipboard failure (error toast always). No silent wrong hex (write uses displayed hex via `Color.fromHex` → `toHex()`).

---

### Sign-off

Gates 1–3 run and passed. Story **5.1** ✅ Done.
