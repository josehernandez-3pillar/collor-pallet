# Story 3.2: Size and harmony controls wired to palette

**File**: `docs/plans/stories/epic-3-story-3.2-Size-and-harmony-controls-wired-to-palette.md`

**BUILDID**: NO-CYCLE | **Epic**: 3 - HARMONY GENERATION | **ID**: 3.2 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 4  
**Requires**: [2.2, 3.1]  
**Enables**: [4.2]  
**Files Touched**:
  - src/ui/primitives/SegmentedControl.tsx
  - src/ui/controls/SizeControl.tsx
  - src/ui/controls/HarmonyControl.tsx
  - src/ui/ColorPalette.tsx
  - src/ui/PalettePreview.tsx  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** user selects size 2–5 and a harmony mode; a preview list shows exactly N color hexes regenerated from the current base (SC-2, SC-3, FC-1, FC-5). **Mechanism:** `SegmentedControl` primitives + Size/Harmony controls update React state; `generatePalette(baseHex, mode, size)` recalculates; `PalettePreview` renders hex chips/list between wheel and future swatch bar. **Authz & preconditions:** no auth; permissions `palette:set-size`, `palette:set-harmony`, `palette:view`. **Edge & idempotency:** re-clicking the same size keeps N; changing mode with same size regenerates; wheel change regenerates with current size/mode. **Regression:** all four sizes; three modes; count mismatches are release-blocking.

---

#### 👤 User Reference

**Description**:  
Users can now choose how many colors they want (2, 3, 4, or 5) and which color-theory style to use (complementary, analogous, or triadic). Changing either control — or the base wheel color — refreshes a simple preview of the generated palette hex values. The polished named swatch bar comes in the next epic; this story proves generation is wired end-to-end. Edge cases: selecting the same option again still shows a correct count; switching modes updates the set; invalid states should not appear because controls only offer legal values.

**Acceptance Criteria**:
- Controls exist to pick size 2, 3, 4, or 5.
- Controls exist to pick complementary, analogous, or triadic.
- Changing size shows exactly that many preview colors.
- Changing harmony mode updates the preview relative to the current base color.
- Changing the wheel regenerates the preview using the current size and mode.
- Preview sits below the wheel (and controls), above the reserved swatch-bar area.
- No login required.

**User Journey** (no role variation — all users see the same view):
- **Entry**: User opens demo with wheel already working.
- **Load**: Defaults apply (`defaultSize` / `defaultHarmony` or documented defaults e.g. size 5, analogous).
- **Render**: Segmented size + harmony controls visible; preview shows N hexes.
- **Interact**: User picks size 3 → preview length 3; picks complementary → colors change; moves wheel → preview updates.
- **Empty/error**: Controls never offer illegal sizes; if generation throws (shouldn’t for legal inputs), show muted inline message (optional) without crashing.
- **Responsive**: Controls full width of ~560px column; low-density spacing 16–24px gaps.

**Flow Diagram**:

```mermaid
flowchart TD
  A[User changes size or harmony or wheel] --> B[Update React state]
  B --> C[generatePalette base mode size]
  C --> D[PalettePreview renders N hexes]
  D --> E{Count equals size?}
  E -- no --> F[Bug — fails AC]
  E -- yes --> G[User continues]
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-2, SC-3; permissions set-size/set-harmony/view
- `docs/ui-ux/ui-ux-spec.md` — SegmentedControls, low density, primary `#0D9488`
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — primitives catalogue (`SegmentedControl`)
- `docs/plans/stories/epic-3-story-3.1-Harmony-strategies-and-generatePalette-use-case.md`

**Design Tokens** (FE):
- Colors: primary `#0D9488`, selected segment bg primary / text `#FFFFFF`, unselected `#FFFFFF` text `#212121`, border `#E0E0E0`
- Spacing: 8px base; control gap 16px; padding 24–32px
- Typography: 14–16px labels; hex 14px
- Validation: on-change discrete controls | Error: toast not required yet; optional inline
- Icons: Lucide not required on segments
- Touch/desktop target: min height 32px segments

**Description**:  
Add reusable `SegmentedControl` primitive (no domain logic). `SizeControl` options `[2,3,4,5]`; `HarmonyControl` options for three modes with human labels. `ColorPalette` holds `size`, `harmony`, `base` state; `useMemo`/`useEffect` derives `colors = generatePalette(...)`. `PalettePreview` shows simple swatches or hex list (names optional — full SwatchBar is 4.2). Call `onPaletteChange` if provided with `{ hex, name?: '', index }[]` or hex-only — prefer hex+index now; names filled in 4.2.

**Acceptance Criteria**:
- [ ] `SegmentedControl` in `src/ui/primitives/`
- [ ] Size + Harmony controls use the primitive
- [ ] For each size 2–5, preview length matches
- [ ] Mode changes regenerate without remounting wheel
- [ ] Wheel changes regenerate preview
- [ ] Defaults from props: `defaultSize`, `defaultHarmony`
- [ ] Component tests cover size=3 → 3 items; mode switch calls generation path
- [ ] Layout order: wheel → controls → preview → swatch-bar slot

**RBAC Enforcement**:  
No role-differentiated access — single actor.

| Persona | Permission key | Guarded route/endpoint | Allowed | Denied behavior | UI when denied |
|---------|----------------|------------------------|---------|-----------------|----------------|
| User | palette:set-size | SizeControl | yes | n/a | always shown |
| User | palette:set-harmony | HarmonyControl | yes | n/a | always shown |
| User | palette:view | PalettePreview | yes | n/a | always shown |

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| Select size 4 | Preview length 4 | State size=4; optional onPaletteChange |
| Select complementary | Preview updates | State harmony=complementary |
| Repeat same size (idempotent) | Still length N | May re-fire onPaletteChange — document; prefer stable memo to avoid loops |
| Wheel change | Preview regenerates | None else |
| Unauthorized | N/A | None |
| Generation throw | Keep prior preview or show inline error text | No crash |

**QA-observable behaviour**:
- DOM/testids show exactly N preview items for selected size.
- Changing mode changes at least one non-base hex for typical bases (assert not all identical to pre-change set when distinguishable).
- **What does NOT change**: no clipboard; CSS names not required on preview (4.2).

**Prerequisites**: 2.2 + 3.1 Done.

**Context**:  
`docs/ui-ux/ui-ux-spec.md`, stories 2.2 + 3.1

**Patterns**: UI primitives; ColorPalette thin orchestration — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Implement `SegmentedControl` (options, value, onChange, aria).

2. Implement `SizeControl` / `HarmonyControl` wrappers.

3. Implement `PalettePreview` listing `colors.map(c => c.toHex())` with `data-testid="palette-preview-item"`.

4. Wire state in `ColorPalette`:
   ```tsx
   const colors = useMemo(
     () => generatePalette(base.toHex(), harmony, size),
     [base, harmony, size],
   );
   useEffect(() => {
     onPaletteChange?.(
       colors.map((c, index) => ({ hex: c.toHex(), name: '', index })),
     );
   }, [colors, onPaletteChange]);
   ```

5. Tests with Testing Library: click size 2 → 2 preview items.

**Tests**:

```tsx
it('shows 3 preview items when size 3 selected', async () => {
  render(<ColorPalette defaultSize={3} defaultHex="#FF0000" />);
  expect(screen.getAllByTestId('palette-preview-item')).toHaveLength(3);
});
```

Manual:
- Demo: toggle all sizes and modes; confirm counts
- Move wheel; confirm preview updates

**Quality**: ESLint 0; tests pass; coverage on new UI files; a11y: segments keyboard-focusable

**OUT**:  
❌ Named SwatchBar under wheel (4.2) — preview may be temporary  
❌ Copy/toast (5.1)  
❌ Extra harmony modes  

**Evidence**:  
- Screenshots of size 2 and 5  
- Test output
