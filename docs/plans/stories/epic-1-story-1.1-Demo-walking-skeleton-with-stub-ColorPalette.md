# Story 1.1: Demo walking skeleton with stub ColorPalette

**File**: `docs/plans/stories/epic-1-story-1.1-Demo-walking-skeleton-with-stub-ColorPalette.md`

**BUILDID**: NO-CYCLE | **Epic**: 1 - PROJECT FOUNDATION | **ID**: 1.1 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 2  
**Requires**: [1.0]  
**Enables**: [2.2]  
**Files Touched**:
  - src/index.ts
  - src/ui/ColorPalette.tsx
  - demo/index.html
  - demo/main.tsx
  - demo/App.tsx
  - package.json  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** demo page loads and shows a visible stub Color Palette region (title/placeholder text) proving the library entry mounts in a host React tree. **Mechanism:** Vite demo bootstraps `demo/main.tsx` → `App` imports `ColorPalette` from the package entry (`src/index.ts`); stub component renders static placeholder markup only (no wheel/harmony yet). **Authz & preconditions:** no auth; single User; any local visitor to the demo URL. **Edge & idempotency:** refresh repeats the same stub; missing export fails compile/dev server with a clear module error; empty props still render stub. **Regression:** demo boot, stub visibility, public export path; release-blocking if demo cannot mount the exported component.

---

#### 👤 User Reference

**Description**:  
After the tooling seed, this story delivers the first **visible** proof that the Color Palette product can live inside a React app: a local demo page that shows a stub “Color Palette” area. Users (and stakeholders) can open the demo and see that the embeddable component mounts — even though the real color wheel and swatches are not built yet. It solves “we have configs but nothing to look at.” Edge cases: refreshing the page still shows the stub; if the component export is broken, the demo fails loudly during development rather than showing a blank mystery page; the stub must remain readable with the approved spacious (low-density) layout chrome from the design direction (neutral background, clear heading).

**Acceptance Criteria**:
- Opening the local demo shows a page that includes a Color Palette stub region (heading or equivalent label visible).
- The stub is provided by the shared component export (not a one-off only inside the demo file).
- Refreshing the demo still shows the same stub (repeatable).
- No login is required to view the demo.
- Real color wheel, harmony controls, and swatch bar are **not** required yet (placeholder copy is OK).
- A developer integrating later can import the component from the package entry point used by the demo.

**User Journey** (no role variation — all users see the same view):
- **Entry**: Developer or stakeholder runs the demo and opens the local URL in a desktop browser.
- **Load**: The demo app boots; if modules resolve, the main view appears without an auth gate.
- **Render**: A stub Color Palette block is visible (e.g. heading “Color Palette” plus short placeholder text that the wheel arrives in a later story).
- **Interact**: No palette interactions required yet; focusing the page/stub container is enough to confirm it is in the document.
- **Empty/error**: If the component export is missing, the dev server/build shows a module resolution error instead of a silent blank host; user sees failure clearly in the tool output.
- **Responsive**: Desktop-only target; stub remains readable in a centered content column (~560px max width per UI spec).

**Flow Diagram**:

```mermaid
flowchart TD
  A[Run demo script] --> B[Vite serves demo/index.html]
  B --> C[main.tsx mounts App]
  C --> D{ColorPalette export resolves?}
  D -- no --> E[Module error in terminal/browser]
  D -- yes --> F[App renders stub ColorPalette]
  F --> G[User sees placeholder Color Palette region]
  G --> H[Refresh]
  H --> F
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-7 npm/React embed; MVP demo page
- `docs/architecture/design/00-system-architecture-greenfield.md` — `ColorPalette` composition root; demo under `demo/`
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — `src/ui/ColorPalette.tsx`, `src/index.ts` public exports; primitives later
- `docs/ui-ux/ui-ux-spec.md` — tokens: background `#FAFAFA`, surface `#FFFFFF`, text `#212121`, primary `#0D9488`, density low, max width centered

**Design Tokens** (FE):
- Colors: background `#FAFAFA`, surface `#FFFFFF`, text `#212121`, text_muted `#757575`, primary `#0D9488`, border `#E0E0E0`
- Spacing: base 8px; section padding 24–32px (low density)
- Typography: Roboto/system-ui, base 16px, heading ~20–24px weight 600
- Validation: N/A | Error: N/A for stub (tooling errors only)
- Icons: none required in stub (Lucide later)

**Description**:  
Implement the walking skeleton: create `src/ui/ColorPalette.tsx` as a stub React component accepting the future props shape optionally (`defaultHex?`, `defaultSize?`, `defaultHarmony?`, `className?`) but ignoring behavior beyond rendering placeholder UI. Export it from `src/index.ts`. Create Vite demo entry (`demo/index.html`, `demo/main.tsx`, `demo/App.tsx`) that imports `{ ColorPalette }` from the library entry (relative path into `src` or alias — document choice). Update `package.json` scripts if needed so `npm run dev` serves the demo. Align stub styling with UI tokens (surface card, primary accent on title). Do not add react-colorful yet.

**Acceptance Criteria**:
- [ ] `src/ui/ColorPalette.tsx` exports a React function component `ColorPalette`
- [ ] `src/index.ts` re-exports `ColorPalette` (and types if defined)
- [ ] `demo/App.tsx` renders `<ColorPalette />` inside a simple DemoShell-like layout (sidebar optional; main content centered)
- [ ] `npm run dev` serves the demo; stub heading visible
- [ ] Stub uses design tokens (hex literals or CSS variables matching ui-ux-spec)
- [ ] Props may be typed per architecture draft; behavior beyond render is out of scope
- [ ] No harmony/wheel/swatch implementation
- [ ] Unit or component smoke test optional but recommended: render `<ColorPalette />` and assert text/heading present

**RBAC Enforcement**:  
No role-differentiated access — single actor.

- **Enforcement point(s)**: none (no auth layer)
- **Denied-access contract**: N/A
- **Scope derivation**: N/A

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| `npm run dev` with valid 1.0+1.1 files | Dev server up; browser shows stub | HMR watches `src/` + `demo/` |
| Repeat refresh (idempotent) | Same stub UI | No state persistence required |
| Import path broken / missing export | Vite/TS error; page may blank with overlay | None — fix export |
| Render `<ColorPalette />` with no props | Stub still renders | None |
| Unauthorized user | N/A — no auth | None |
| Empty demo `App` forgetting ColorPalette | Page without stub — **fails AC** | Detect in review |

**QA-observable behaviour**:
- Demo document contains visible text identifying the Color Palette stub (e.g. “Color Palette”).
- The stub appears in the main content area on a light background consistent with `#FAFAFA` / white surface card.
- Refresh does not remove the stub.
- **What does NOT change**: no clipboard writes, no generated palette colors, no network calls.

**Prerequisites**: Story 1.0 Done (root tooling + install).

**Context**:  
`docs/ui-ux/ui-ux-spec.md`, `docs/architecture/design/01-patterns-and-standards-greenfield.md`, `docs/plans/stories/epic-1-story-1.0-Root-tooling-seed.md`

**Patterns**: UI composition root `ColorPalette`; public export barrel `src/index.ts`; demo host — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Create stub component:
   ```tsx
   // src/ui/ColorPalette.tsx
   import type { CSSProperties } from 'react';

   export type ColorPaletteProps = {
     defaultHex?: string;
     defaultSize?: 2 | 3 | 4 | 5;
     defaultHarmony?: 'complementary' | 'analogous' | 'triadic';
     className?: string;
   };

   const card: CSSProperties = {
     background: '#FFFFFF',
     color: '#212121',
     padding: 32,
     borderRadius: 8,
     border: '1px solid #E0E0E0',
     maxWidth: 560,
     margin: '0 auto',
   };

   export function ColorPalette(_props: ColorPaletteProps) {
     return (
       <section className="color-palette" style={card} data-testid="color-palette-stub">
         <h1 style={{ color: '#0D9488', fontSize: 24, fontWeight: 600, marginTop: 0 }}>
           Color Palette
         </h1>
         <p style={{ color: '#757575', marginBottom: 0 }}>
           Stub — color wheel and swatches arrive in later stories.
         </p>
       </section>
     );
   }
   ```

2. Export from package entry:
   ```ts
   // src/index.ts
   export { ColorPalette } from './ui/ColorPalette';
   export type { ColorPaletteProps } from './ui/ColorPalette';
   ```

3. Create demo host:
   ```html
   <!-- demo/index.html -->
   <!doctype html>
   <html lang="en">
     <head>
       <meta charset="UTF-8" />
       <meta name="viewport" content="width=device-width, initial-scale=1.0" />
       <title>Color Palette Demo</title>
     </head>
     <body>
       <div id="root"></div>
       <script type="module" src="/main.tsx"></script>
     </body>
   </html>
   ```
   ```tsx
   // demo/main.tsx
   import { createRoot } from 'react-dom/client';
   import { App } from './App';

   createRoot(document.getElementById('root')!).render(<App />);
   ```
   ```tsx
   // demo/App.tsx
   import { ColorPalette } from '../src';

   export function App() {
     return (
       <div style={{ minHeight: '100vh', background: '#FAFAFA', padding: 32 }}>
         <ColorPalette />
       </div>
     );
   }
   ```

4. Adjust `package.json` / `vite.config.ts` from 1.0 so `dev` serves `demo/` and resolves React; add `@vitejs/plugin-react` if not already present in 1.0.

5. Add optional smoke test:
   ```tsx
   // src/ui/ColorPalette.test.tsx
   import { render, screen } from '@testing-library/react';
   import { describe, it, expect } from 'vitest';
   import { ColorPalette } from './ColorPalette';

   describe('ColorPalette stub', () => {
     it('renders stub heading', () => {
       render(<ColorPalette />);
       expect(screen.getByText('Color Palette')).toBeInTheDocument();
     });
   });
   ```

6. Run `npm run dev` and verify stub in browser; run `npm test` if smoke test added.

**Tests**:

```tsx
describe('ColorPalette stub', () => {
  it('renders stub heading', () => {
    render(<ColorPalette />);
    expect(screen.getByText('Color Palette')).toBeInTheDocument();
  });
});
```

Manual:
- `npm run dev` → open URL → see “Color Palette” stub
- Hard refresh → stub still present
- Confirm import is from `src/index.ts` path used by demo

**Quality**: ESLint 0 on new files; tests pass if present; coverage ≥85% on stub component file if tested; no console errors in demo

**OUT**:  
❌ react-colorful / real wheel  
❌ Harmony generation or size controls  
❌ SwatchBar / copy / toast  
❌ Publishing npm  
❌ Full DemoShell sidebar (optional minimal chrome only)

**Evidence**:  
- Screenshot of demo stub  
- `npm test` / `npm run dev` output  
- Paths of created files
