# Story 3.1: Harmony strategies and generatePalette use case

**File**: `docs/plans/stories/epic-3-story-3.1-Harmony-strategies-and-generatePalette-use-case.md`

**BUILDID**: NO-CYCLE | **Epic**: 3 - HARMONY GENERATION | **ID**: 3.1 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 3  
**Requires**: [2.1]  
**Enables**: [3.2]  
**Files Touched**:
  - src/domain/harmony/types.ts
  - src/domain/harmony/complementary.ts
  - src/domain/harmony/analogous.ts
  - src/domain/harmony/triadic.ts
  - src/domain/harmony/index.ts
  - src/domain/harmony/harmony.test.ts
  - src/application/generate-palette.ts
  - src/application/generate-palette.test.ts  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** unit tests prove each harmony mode returns exactly N colors (N∈{2,3,4,5}) with index-0 equal to the base hex (SC-2, SC-3). **Mechanism:** Strategy-registered generators (`complementary` / `analogous` / `triadic`) plus `generatePalette` application use case composing `Color` + `PaletteSize` + mode. **Authz & preconditions:** no auth; pure functions; permission `palette:set-harmony` / `palette:set-size` enforced later in UI. **Edge & idempotency:** unknown mode throws `DomainError`; same inputs → equal hex lists; near-gray bases still return length N. **Regression:** harmony matrix sizes×modes; unknown mode; base-first invariant; release-blocking if length ≠ N.

---

#### 👤 User Reference

**Description**:  
This story adds the “brain” that turns one base color into a small design palette using classic color-theory relationships: complementary, analogous, and triadic. It does not yet add on-screen controls — those come next — but it guarantees that when the UI asks for 2–5 colors in a chosen mode, the system returns exactly that many colors, starting from the user’s base color. Edge cases: asking for an unknown mode fails clearly; asking twice with the same inputs yields the same palette; awkward base colors still produce the requested count.

**Acceptance Criteria**:
- Complementary, analogous, and triadic modes are supported.
- For every mode and every size 2, 3, 4, and 5, the result length equals the requested size.
- The first color in the result matches the base color’s hex.
- An unknown mode is rejected with a clear error.
- The same inputs produce the same outputs when repeated.
- No UI controls are required in this story.

**User Flow**:  
Actor: system — no role variation.

**Flow Diagram**:

```mermaid
flowchart TD
  A[generatePalette baseHex mode size] --> B[Color.fromHex + PaletteSize.from]
  B --> C{Known HarmonyMode?}
  C -- no --> D[DomainError unknown mode]
  C -- yes --> E[Strategy.generate]
  E --> F[Return Color array length = size]
  F --> G[index 0 equals base]
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-2, SC-3; FC-1, FC-5
- `docs/architecture/design/00-system-architecture-greenfield.md` — harmony sketch; GeneratePaletteUseCase
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — Strategy registry DO/DON'T

**Description**:  
Implement Strategy pattern for harmonies. Each strategy receives `base: Color` and `size: PaletteSize` and returns `Color[]` with `length === size.value` and `result[0].equals(base)`. Use HSL hue rotation helpers from `Color` (add `Color.fromHsl` or `rotateHue` on Color if needed — keep helpers in domain/color.ts; if you must touch `color.ts`, that is an additive change to a file owned by 2.1: **prefer** adding hue helpers only in harmony modules using `toHsl`/`fromHsl` factory on Color — if `fromHsl` missing, extend `color.ts` minimally and note in evidence). Application `generatePalette(baseHex, mode, size)` validates inputs then delegates. No React.

**Suggested hue rules** (document constants in code comments + tests):
- **complementary**: include base + hue+180°; distribute remaining slots along the arc or alternate lightnesses as needed to fill N
- **analogous**: base ± ~30° steps to fill N
- **triadic**: base +120° +240°; for N≠3, distribute extras by mixing/lightness steps while keeping length N

**Acceptance Criteria**:
- [ ] `HarmonyMode` type = `'complementary' | 'analogous' | 'triadic'`
- [ ] `HarmonyStrategy` interface with `id` + `generate(base, size)`
- [ ] Registry in `harmony/index.ts` via `generateHarmony(mode, base, size)`
- [ ] Unknown mode throws `DomainError`
- [ ] `generatePalette` in application layer returns `{ hex: string }[]` or `Color[]` — prefer returning `Color[]` or DTOs without names yet (`SwatchDto` names arrive in 4.x); simplest: `Color[]`
- [ ] Tests: for each mode × size 2..5 → length N; `[0]` hex equals base; unknown mode throws; idempotent repeat
- [ ] No `if (mode === …)` chain in callers — registry only

**RBAC Enforcement**:  
No role-differentiated access — single actor.

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| Valid base + `analogous` + size 5 | 5 Colors; `[0]` = base | None |
| Repeat identical call (idempotent) | Same hex sequence | None |
| Mode `'nope'` | throw `DomainError` | None |
| Invalid hex into generatePalette | throw from `Color.fromHex` | None |
| Invalid size | throw from `PaletteSize.from` | None |
| Unauthorized | N/A | None |

**QA-observable behaviour**:
- Vitest matrix passes for 3 modes × 4 sizes (12 cases) on length + base-first.
- Unknown mode test expects throw.
- **What does NOT change**: no UI files in this story’s scope; no CSS names yet.

**Prerequisites**: 2.1 Done.

**Context**:  
`docs/architecture/design/01-patterns-and-standards-greenfield.md` (Strategy), `docs/plans/stories/epic-2-story-2.1-Color-and-PaletteSize-domain.md`

**Patterns**: Strategy registry; Use Case; DomainError — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Add `types.ts` with `HarmonyMode` + `HarmonyStrategy`.

2. Implement three strategy modules; each builds HSL-derived Colors and returns exactly `size.value` items with base first.

3. Register in `index.ts`:
   ```ts
   const strategies: Record<HarmonyMode, HarmonyStrategy> = {
     complementary: complementaryStrategy,
     analogous: analogousStrategy,
     triadic: triadicStrategy,
   };

   export function generateHarmony(mode: HarmonyMode, base: Color, size: PaletteSize): Color[] {
     const strategy = strategies[mode];
     if (!strategy) throw new DomainError(`Unknown harmony mode: ${mode}`);
     return strategy.generate(base, size);
   }
   ```

4. Application use case:
   ```ts
   export function generatePalette(
     baseHex: string,
     mode: HarmonyMode,
     sizeValue: number,
   ): Color[] {
     const base = Color.fromHex(baseHex);
     const size = PaletteSize.from(sizeValue);
     return generateHarmony(mode, base, size);
   }
   ```

5. Tests in `harmony.test.ts` and `generate-palette.test.ts`.

**Tests**:

```ts
describe.each(['complementary', 'analogous', 'triadic'] as const)('%s', (mode) => {
  it.each([2, 3, 4, 5] as const)('returns %i colors with base first', (n) => {
    const base = Color.fromHex('#336699');
    const result = generateHarmony(mode, base, PaletteSize.from(n));
    expect(result).toHaveLength(n);
    expect(result[0].toHex()).toBe(base.toHex());
  });
});
```

Manual: N/A UI — attach Vitest output.

**Quality**: ESLint 0; domain/application React-free; coverage ≥85% on harmony + generate-palette; tests 100% pass

**OUT**:  
❌ UI segmented controls (3.2)  
❌ Color naming (4.1)  
❌ SwatchBar (4.2)  
❌ Extra modes beyond the three unless tests+docs updated (stick to three for MVP)

**Evidence**:  
- Vitest output for matrix  
- Coverage for `src/domain/harmony/**` and `generate-palette.ts`
