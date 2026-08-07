# Story 4.1: CSS nearest color naming

**File**: `docs/plans/stories/epic-4-story-4.1-CSS-nearest-color-naming.md`

**BUILDID**: NO-CYCLE | **Epic**: 4 - SWATCH BAR + NAMES | **ID**: 4.1 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 3  
**Requires**: [2.1]  
**Enables**: [4.2]  
**Files Touched**:
  - src/domain/naming/css-named-colors.ts
  - src/domain/naming/nearest-name.ts
  - src/domain/naming/nearest-name.test.ts
  - src/application/resolve-color-name.ts
  - src/application/resolve-color-name.test.ts  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** for known CSS colors (e.g. `#FF0000`) tests assert the resolved display name is the expected CSS keyword (e.g. `red`); every hex still returns a non-empty name (SC-5 prep). **Mechanism:** static CSS named-color catalog + Euclidean RGB (or HSL) nearest-neighbor; `resolveColorName(hex)` application use case. **Authz & preconditions:** no auth; pure functions. **Edge & idempotency:** unknown/custom hex returns closest name (never empty; fallback `"Custom"` only if catalog empty — catalog must not be empty); repeated calls identical; invalid hex throws via `Color.fromHex`. **Regression:** exact matches for a sample of CSS keywords; non-empty for random hex; release-blocking if name can be blank.

---

#### 👤 User Reference

**Description**:  
This story teaches the system how to attach a **human-readable color name** to any hex value by finding the nearest standard CSS/common color name (for example, a pure red hex should be called “red”). Users will see these names later under each swatch; this story only builds the naming engine. Edge cases: odd hex values still get some nearest name (never blank); the same hex always yields the same name; invalid hex is rejected before naming.

**Acceptance Criteria**:
- Exact or near-exact standard colors resolve to the expected CSS-style name (spot-check several).
- Every valid hex produces a non-empty name string.
- Repeating the lookup for the same hex returns the same name.
- Invalid hex is rejected (error), not named.
- No swatch UI is required in this story.

**User Flow**:  
Actor: system — no role variation.

**Flow Diagram**:

```mermaid
flowchart TD
  A[resolveColorName hex] --> B[Color.fromHex]
  B --> C[Nearest neighbor vs CSS catalog]
  C --> D[Return non-empty name string]
  B --> E[DomainError if invalid hex]
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-5 nearest CSS/common name; assumptions on naming
- `docs/architecture/design/00-system-architecture-greenfield.md` — ResolveColorNameUseCase; CssNamedColorCatalog
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — naming under `src/domain/naming/`

**Description**:  
Ship a static map/list of CSS Color Module named colors (sufficient subset OK for MVP if it includes common keywords: `red`, `white`, `black`, `blue`, `green`, etc. — prefer a comprehensive CSS named-color list). Implement `nearestName(color: Color): string` using Euclidean distance in RGB space (document formula). `resolveColorName(hex: string): string` parses then names. No React. Catalog file may be large data — keep it plain TS.

**Acceptance Criteria**:
- [ ] `css-named-colors.ts` exports catalog `{ name: string; hex: string }[]` or Record
- [ ] `nearestName(color)` returns non-empty string
- [ ] Exact hex match (normalized) returns that keyword when present in catalog
- [ ] `resolveColorName` integrates Color parsing + nearestName
- [ ] Tests: `#FF0000` → `red` (or catalog’s canonical casing); `#FFFFFF` → `white`; random mid hex → non-empty; invalid → throw
- [ ] Idempotent repeats
- [ ] Domain React-free

**RBAC Enforcement**:  
No role-differentiated access — single actor.

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| `resolveColorName('#FF0000')` | `'red'` (canonical) | None |
| Repeat same hex (idempotent) | Identical string | None |
| Valid uncommon hex | Closest catalog name (non-empty) | None |
| Invalid hex | throw `DomainError` | None |
| Empty catalog (shouldn’t ship) | Fallback `'Custom'` **or** fail tests — catalog must be non-empty in MVP | None |
| Unauthorized | N/A | None |

**QA-observable behaviour**:
- Spot-check assertions for red/white/black (or equivalent catalog names) pass.
- Property-style test: 20 random valid hex → all names `length > 0`.
- **What does NOT change**: no UI; hex remains source of truth for identity.

**Prerequisites**: 2.1 Done.

**Context**:  
`docs/architecture/design/00-system-architecture-greenfield.md`, `docs/plans/stories/epic-2-story-2.1-Color-and-PaletteSize-domain.md`

**Patterns**: Pure domain catalog; application use case — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Add `css-named-colors.ts` with CSS named colors (hex uppercase to match Color normalization policy).

2. Implement distance + nearest:
   ```ts
   export function nearestName(color: Color): string {
     const { r, g, b } = color.toRgb();
     let best = CSS_NAMED_COLORS[0];
     let bestDist = Infinity;
     for (const entry of CSS_NAMED_COLORS) {
       const c = Color.fromHex(entry.hex);
       const rgb = c.toRgb();
       const d = (rgb.r - r) ** 2 + (rgb.g - g) ** 2 + (rgb.b - b) ** 2;
       if (d < bestDist) {
         bestDist = d;
         best = entry;
       }
     }
     return best.name;
   }
   ```

3. Application:
   ```ts
   export function resolveColorName(hex: string): string {
     return nearestName(Color.fromHex(hex));
   }
   ```

4. Tests for exact and non-empty guarantees.

**Tests**:

```ts
describe('resolveColorName', () => {
  it('names pure red', () => {
    expect(resolveColorName('#FF0000').toLowerCase()).toBe('red');
  });

  it('always returns non-empty for valid hex', () => {
    expect(resolveColorName('#123456').length).toBeGreaterThan(0);
  });
});
```

Manual: N/A — Vitest evidence.

**Quality**: ESLint 0; coverage ≥85% on naming modules; tests pass

**OUT**:  
❌ SwatchBar UI (4.2)  
❌ Brand Pantone names  
❌ ML-based naming APIs  

**Evidence**:  
- Vitest output  
- Note catalog size (# of entries)
