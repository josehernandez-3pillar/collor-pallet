# Story 4.2: SwatchBar with name and hex under wheel

**File**: `docs/plans/stories/epic-4-story-4.2-SwatchBar-with-name-and-hex-under-wheel.md`

**BUILDID**: NO-CYCLE | **Epic**: 4 - SWATCH BAR + NAMES | **ID**: 4.2 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 5  
**Requires**: [3.2, 4.1]  
**Enables**: [5.1]  
**Files Touched**:
  - src/ui/primitives/Swatch.tsx
  - src/ui/SwatchBar.tsx
  - src/ui/ColorPalette.tsx
  - src/index.ts  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** under the color wheel (below controls), a swatch bar shows exactly N color chips each with a non-empty name and `#RRGGBB` (SC-4, SC-5, FC-2). **Mechanism:** `resolveColorName` per palette color; `Swatch` primitive + `SwatchBar` composite; `ColorPalette` replaces/augments preview slot with the bar. **Authz & preconditions:** no auth; `palette:view`. **Edge & idempotency:** size/mode/wheel changes refresh names+hex; never blank name/hex; N always matches size. **Regression:** bar below wheel; all swatches labeled; release-blocking if any swatch lacks name or hex.

---

#### 👤 User Reference

**Description**:  
Users finally see the **pantone-style bar** under the wheel: one chip per generated color with its readable name and hex code underneath for later use. This is the main visual payoff of the MVP palette. Copy-to-clipboard buttons can wait until the next story; visibility of name + hex is mandatory now. Edge cases: when the user changes size, mode, or base color, every swatch updates; no chip appears without both a name and a hex.

**Acceptance Criteria**:
- A swatch bar appears **below** the color wheel (and below size/harmony controls).
- The bar shows exactly as many swatches as the selected size.
- Each swatch shows a color sample, a non-empty name, and a `#RRGGBB` value.
- Changing size, harmony, or base color refreshes the bar.
- Missing name or hex on any swatch is unacceptable.
- Copy buttons are optional in this story (added in 5.1).

**User Journey** (no role variation — all users see the same view):
- **Entry**: User has wheel + controls working from prior stories.
- **Load**: Palette generates; names resolve; bar paints.
- **Render**: Horizontal (wrapping) swatches under controls; low-density gaps; chip + name + hex stacked per item.
- **Interact**: User changes size to 2 → two labeled swatches; changes mode → names/hex update.
- **Empty/error**: Generation always yields N≥2 in MVP controls; if name resolution threw, show fallback name `"Custom"` rather than blank (must still be non-empty).
- **Responsive**: Bar wraps within ~560px column; chips remain readable on desktop.

**Flow Diagram**:

```mermaid
flowchart TD
  A[Palette colors from generatePalette] --> B[For each color resolveColorName]
  B --> C[SwatchBar maps to Swatch primitives]
  C --> D[Render under wheel/controls]
  D --> E{Each swatch has name + hex?}
  E -- no --> F[Fail AC]
  E -- yes --> G[User reads values for design use]
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-4, SC-5, FC-2
- `docs/ui-ux/ui-ux-spec.md` — `swatch_bar: horizontal_wrap`; layout `wheel, controls, swatch_bar`
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — Swatch primitive; SwatchBar composite
- Stories 3.2 + 4.1

**Design Tokens** (FE):
- Colors: chip border `#E0E0E0`; name text `#212121`; hex `#757575`; surface `#FFFFFF`
- Spacing: 16px between swatches; 8px inside swatch stack; bar margin-top 24px
- Typography: name 14px weight 500; hex 12–14px
- Validation: N/A | Error: no blank labels
- Icons: none required until CopyButton (5.1)
- Chip size: ~48–64px square (low density)

**Description**:  
Implement presentational `Swatch` (`hex`, `name`, optional `onCopy` later). `SwatchBar` takes `items: { hex, name, index }[]`. In `ColorPalette`, map `generatePalette` results through `resolveColorName`, pass to `SwatchBar`, place **below** controls. Remove or demote temporary `PalettePreview` if redundant (prefer single bar as source of truth — can delete preview usage to avoid duplication). Update `onPaletteChange` payloads to include real `name`. Export public types if useful; keep primitives internal unless needed.

**Acceptance Criteria**:
- [ ] `Swatch` + `SwatchBar` exist per patterns paths
- [ ] DOM order: wheel, then controls, then swatch bar
- [ ] `getAllByTestId('swatch')` length equals selected size
- [ ] Each swatch has name text + hex text non-empty
- [ ] `onPaletteChange` emits `{ hex, name, index }[]` with names filled
- [ ] Tests for size 5 → 5 swatches with hex pattern
- [ ] No blank names (fallback `"Custom"` only if needed)

**RBAC Enforcement**:  
No role-differentiated access — single actor.

| Persona | Permission key | Guarded route/endpoint | Allowed | Denied behavior | UI when denied |
|---------|----------------|------------------------|---------|-----------------|----------------|
| User | palette:view | SwatchBar | yes | n/a | always shown |

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| Size 5 + valid base | 5 swatches with name+hex | onPaletteChange with names |
| Change harmony | Bar re-renders new names/hex | Callback |
| Repeat same settings (idempotent) | Same labels | Stable list |
| Name resolver edge | Non-empty fallback name | None |
| Unauthorized | N/A | None |
| Empty palette array (bug) | Render empty bar — fails AC if size>0 | Should not occur |

**QA-observable behaviour**:
- Visual: bar under wheel; each chip labeled with name + hex.
- Test: N swatches; each hex matches `/^#[0-9A-F]{6}$/` (per normalization); name `trim().length > 0`.
- **What does NOT change**: clipboard not written in this story.

**Prerequisites**: 3.2 + 4.1 Done.

**Context**:  
`docs/ui-ux/ui-ux-spec.md`, stories 3.2 + 4.1

**Patterns**: Composite + primitives — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Implement `Swatch.tsx` (chip div `background: hex`, name, hex text, `data-testid="swatch"`).

2. Implement `SwatchBar.tsx` (`role="list"`, items `role="listitem"`).

3. Wire `ColorPalette`:
   ```tsx
   const swatches = useMemo(
     () =>
       colors.map((c, index) => ({
         hex: c.toHex(),
         name: resolveColorName(c.toHex()),
         index,
       })),
     [colors],
   );
   // render <SwatchBar items={swatches} /> below controls
   ```

4. Drop duplicate preview list if present.

5. Component tests + manual demo check.

**Tests**:

```tsx
it('renders named swatches under the wheel for size 4', () => {
  render(<ColorPalette defaultSize={4} defaultHex="#336699" />);
  const swatches = screen.getAllByTestId('swatch');
  expect(swatches).toHaveLength(4);
  swatches.forEach((node) => {
    expect(node.textContent || '').toMatch(/#[0-9A-Fa-f]{6}/);
  });
});
```

Manual:
- Confirm visual order wheel → controls → bar
- Resize to 2 and 5; all names visible

**Quality**: ESLint 0; tests pass; coverage on Swatch/SwatchBar; a11y list roles

**OUT**:  
❌ Copy button / toast (5.1)  
❌ npm publish polish (5.2)  
❌ Drag-reorder swatches  

**Evidence**:  
- Screenshot of bar under wheel with names+hex  
- Test output
