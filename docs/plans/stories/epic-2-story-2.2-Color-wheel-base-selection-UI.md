# Story 2.2: Color wheel base selection UI

**File**: `docs/plans/stories/epic-2-story-2.2-Color-wheel-base-selection-UI.md`

**BUILDID**: NO-CYCLE | **Epic**: 2 - BASE COLOR WHEEL | **ID**: 2.2 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 3  
**Requires**: [1.1, 2.1]  
**Enables**: [3.2]  
**Files Touched**:
  - src/ui/ColorPalette.tsx
  - src/ui/ColorWheelBlock.tsx
  - package.json
  - src/index.ts  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** user drags/selects on the color wheel and the displayed base hex updates to a valid `#RRGGBB` (SC-1). **Mechanism:** `ColorWheelBlock` wraps `react-colorful` `HexColorPicker`; on change, hex is parsed via `Color.fromHex` and held in `ColorPalette` state; invalid `defaultHex` coerced to `#FF0000` (or documented default). **Authz & preconditions:** no auth; permission `palette:select-base` implied for all Users; demo or host renders component. **Edge & idempotency:** re-selecting same color keeps same hex; bad defaultHex does not crash; rapid wheel moves always show valid hex. **Regression:** wheel visible above future bar region; hex readout; coercion path; release-blocking if hex can be non-`#RRGGBB`.

---

#### 👤 User Reference

**Description**:  
This story replaces the stub with a real **color wheel** so anyone using the demo (or a host app) can pick a base color. Under the wheel (or beside it in the component column) the current color’s hexadecimal value is shown so the user knows what they selected. Harmony size controls and the swatch bar are still later stories — here the goal is a trustworthy base color. Edge cases: a bad starting color from the host is fixed to a safe default instead of crashing; picking the same color again still shows a valid hex; the layout leaves room below for the future swatch bar (wheel stays on top).

**Acceptance Criteria**:
- The demo shows an interactive color wheel (not just the stub text).
- Changing the wheel updates a visible base hex value in `#RRGGBB` form.
- Every selection yields a valid six-digit hex with `#`.
- An invalid starting hex from configuration does not crash the page; a safe default appears.
- The wheel sits in the upper part of the component (space remains below for the future swatch bar).
- No login required.
- Harmony modes, palette size controls, and named swatches are not required yet.

**User Journey** (no role variation — all users see the same view):
- **Entry**: User opens the demo (or host page) with `ColorPalette` mounted.
- **Load**: Component initializes base color from `defaultHex` or safe default; wheel appears.
- **Render**: `HexColorPicker` visible; current `#RRGGBB` readout visible; low-density spacing per design.
- **Interact**: User adjusts the wheel; readout updates to match the selected color.
- **Empty/error**: Invalid `defaultHex` → coerce to default (e.g. `#FF0000`) and still render; no blank crash screen.
- **Responsive**: Desktop-centered column (~560px); wheel usable with pointer.

**Flow Diagram**:

```mermaid
flowchart TD
  A[Mount ColorPalette] --> B{defaultHex valid?}
  B -- no --> C[Coerce to #FF0000]
  B -- yes --> D[Use Color.fromHex]
  C --> E[Render ColorWheelBlock + hex readout]
  D --> E
  E --> F[User changes wheel]
  F --> G[Parse hex via Color.fromHex]
  G --> H[Update state + readout]
  H --> F
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-1, FC-4; permission `palette:select-base`
- `docs/architecture/design/00-system-architecture-greenfield.md` — react-colorful; ColorPalette layout wheel above bar
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — UI may import domain; no domain→React
- `docs/ui-ux/ui-ux-spec.md` — tokens, spinner only if >100ms (instant preferred), layout wheel then controls then bar

**Design Tokens** (FE):
- Colors: primary `#0D9488`, surface `#FFFFFF`, background `#FAFAFA`, text `#212121`, text_muted `#757575`, border `#E0E0E0`
- Spacing: 24–32px padding; 16px gap between wheel and hex readout
- Typography: 16px base; hex mono or 14px medium weight for `#RRGGBB`
- Validation: coerce invalid defaultHex | Error: no toast required for coerce (silent) per architecture
- Icons: Lucide optional; none mandatory

**Description**:  
Add `react-colorful` dependency. Create `ColorWheelBlock` presentational wrapper around `HexColorPicker` (`color` + `onChange` hex strings). Upgrade `ColorPalette` from stub to controlled/local state: initialize with `Color.fromHex` inside try/catch → fallback `#FF0000`. Display `base.toHex()` under/near the wheel. Keep placeholder region below for future swatch bar (optional empty `<div data-testid="swatch-bar-slot" />`). Update exports if `ColorWheelBlock` is not public (prefer not exporting internals). Wire demo to pass optional `defaultHex`.

**Acceptance Criteria**:
- [ ] `package.json` lists `react-colorful` in `dependencies` (not peer)
- [ ] `ColorWheelBlock` uses `HexColorPicker` from react-colorful
- [ ] `ColorPalette` maintains base `Color` state updated on wheel change
- [ ] Visible hex readout always matches state and matches `/^#[0-9A-Fa-f]{6}$/` (normalized)
- [ ] Invalid `defaultHex` coerces without throw to UI
- [ ] Component test: change handler / rerender shows updated hex (fireEvent or user-event)
- [ ] Layout: wheel above swatch-bar slot
- [ ] Domain still has no React imports

**RBAC Enforcement**:  
No role-differentiated access — single actor.

| Persona | Permission key | Guarded route/endpoint | Allowed | Denied behavior | UI when denied |
|---------|----------------|------------------------|---------|-----------------|----------------|
| User | palette:select-base | ColorPalette wheel interaction | yes | n/a (no auth) | wheel always interactive in MVP |

- **Enforcement point(s)**: none server-side; UI always allows selection in MVP
- **Denied-access contract**: N/A
- **Scope derivation**: N/A

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| Mount with `defaultHex="#336699"` | Wheel + readout `#336699` (normalized) | State = Color |
| Wheel onChange `"#00FF00"` | Readout updates to normalized hex | State updated |
| Repeat same color (idempotent) | Same hex displayed | State equal |
| `defaultHex="nope"` | Coerce `#FF0000`; render OK | Optional debug log if `debug` prop later |
| Unauthorized | N/A | None |
| Empty hex from picker (shouldn’t happen) | Ignore or keep previous — do not set invalid state | None |

**QA-observable behaviour**:
- After interaction, on-screen hex matches `/^#[0-9A-F]{6}$/` or lowercase policy from 2.1.
- Wheel control is present (`HexColorPicker` / role or test id).
- Invalid default does not white-screen the demo.
- **What does NOT change**: no multi-swatch bar content, no clipboard, no harmony labels required.

**Prerequisites**: 1.1 Done (stub ColorPalette + demo), 2.1 Done (`Color.fromHex`).

**Context**:  
`docs/ui-ux/ui-ux-spec.md`, `docs/plans/stories/epic-1-story-1.1-Demo-walking-skeleton-with-stub-ColorPalette.md`, `docs/plans/stories/epic-2-story-2.1-Color-and-PaletteSize-domain.md`

**Patterns**: UI → domain import OK; keep ColorPalette thin — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Add dependency:
   ```bash
   npm install react-colorful
   ```

2. Create wheel block:
   ```tsx
   // src/ui/ColorWheelBlock.tsx
   import { HexColorPicker } from 'react-colorful';

   type Props = { hex: string; onChange: (hex: string) => void };

   export function ColorWheelBlock({ hex, onChange }: Props) {
     return (
       <div data-testid="color-wheel-block">
         <HexColorPicker color={hex} onChange={onChange} />
       </div>
     );
   }
   ```

3. Upgrade `ColorPalette.tsx`:
   ```tsx
   import { useMemo, useState } from 'react';
   import { Color, DomainError } from '../domain/color';
   import { ColorWheelBlock } from './ColorWheelBlock';

   function initialColor(defaultHex?: string): Color {
     try {
       return Color.fromHex(defaultHex ?? '#FF0000');
     } catch {
       if (defaultHex) {
         // coerce
       }
       return Color.fromHex('#FF0000');
     }
   }

   export function ColorPalette({ defaultHex, className }: ColorPaletteProps) {
     const [base, setBase] = useState(() => initialColor(defaultHex));
     const hex = base.toHex();

     return (
       <section className={className} style={{ /* tokens */ }} data-testid="color-palette">
         <ColorWheelBlock
           hex={hex}
           onChange={(h) => {
             try {
               setBase(Color.fromHex(h));
             } catch {
               /* ignore invalid transient */
             }
           }}
         />
         <p data-testid="base-hex" style={{ color: '#212121' }}>
           {hex}
         </p>
         <div data-testid="swatch-bar-slot" aria-hidden="true" />
       </section>
     );
   }
   ```

4. Keep `src/index.ts` exporting `ColorPalette` (+ props type).

5. Component test asserting readout updates when `onChange` fired with a new hex (mock picker if needed by exporting a test hook or calling onChange via rerender utilities).

6. Manually verify in demo: drag wheel → hex changes.

**Tests**:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ColorPalette } from './ColorPalette';

describe('ColorPalette wheel', () => {
  it('shows default hex', () => {
    render(<ColorPalette defaultHex="#336699" />);
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#336699');
  });

  it('coerces invalid defaultHex', () => {
    render(<ColorPalette defaultHex="bad" />);
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#FF0000');
  });
});
```

Manual:
- Demo: move wheel → hex updates
- Confirm swatch-bar slot is below wheel
- Confirm react-colorful in package.json dependencies

**Quality**: ESLint 0; tests pass; coverage on ColorPalette/ColorWheelBlock; no domain React imports; demo console clean

**OUT**:  
❌ Size/harmony controls (3.2)  
❌ Harmony generation UI wiring beyond base  
❌ SwatchBar names (4.2)  
❌ Copy/toast (5.1)  
❌ Pantone brand features  

**Evidence**:  
- Demo screenshot (wheel + hex)  
- Test output  
- package.json dependency line for react-colorful
