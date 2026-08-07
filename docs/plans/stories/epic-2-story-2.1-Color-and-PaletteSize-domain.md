# Story 2.1: Color and PaletteSize domain

**File**: `docs/plans/stories/epic-2-story-2.1-Color-and-PaletteSize-domain.md`

**BUILDID**: NO-CYCLE | **Epic**: 2 - BASE COLOR WHEEL | **ID**: 2.1 | **Date**: 2026-07-16 | **Jira**: LOCAL | **GitHub**: LOCAL | **AzureDevOps**: LOCAL  
**Wave**: 2  
**Requires**: [1.0]  
**Enables**: [2.2, 3.1, 4.1]  
**Files Touched**:
  - src/domain/color.ts
  - src/domain/color.test.ts
  - src/domain/palette-size.ts
  - src/domain/palette-size.test.ts  
**Roles Ref**: docs/requirements.md#roles--permissions-matrix — personas this story differentiates: single-actor — no role variation  
**QA Candidate**: Yes — **Observable:** automated tests prove every valid `#RRGGBB` round-trips and every illegal size/hex is rejected with a clear domain error (no UI yet). **Mechanism:** pure TypeScript value objects `Color` and `PaletteSize` in `src/domain/` with hex↔RGB↔HSL helpers; throws `DomainError` on invalid input. **Authz & preconditions:** no auth; callable from any later UI/use case; no permission keys enforced in domain. **Edge & idempotency:** invalid hex/size throw; repeated `fromHex` on the same input yields equal Colors; uppercase/lowercase hex normalize consistently. **Regression:** `color.test.ts` + `palette-size.test.ts` (parse, normalize, conversions, size 2–5 bounds); release-blocking if hex can be invalid silently.

---

#### 👤 User Reference

**Description**:  
This story builds the invisible “rules of color” the product needs before the wheel UI: a reliable way to represent a color as a hex code and to allow only palette lengths 2, 3, 4, or 5. End users will not see a new screen here, but every later feature (wheel, harmonies, swatches, copy) depends on these rules so hex values stay valid and palette size cannot drift to 1 or 6. Edge cases: junk hex is rejected instead of corrupting the palette; sizes outside 2–5 are rejected; the same hex typed with different letter casing is treated as the same color.

**Acceptance Criteria**:
- A color can be created from a valid six-digit hex code with `#`.
- Invalid hex codes are rejected with a clear error (not accepted as “almost fine”).
- Hex values are normalized so `#abc` is not required — MVP uses full `#RRGGBB` only (3-digit shorthand may be rejected or expanded — pick one and test it; prefer reject or expand to six digits consistently).
- Palette size accepts only 2, 3, 4, or 5.
- Other sizes are rejected with a clear error.
- Creating the same valid hex twice produces equal comparable colors.
- No React UI is required for this story.

**User Flow**:  
Actor: system — no role variation.

**Flow Diagram**:

```mermaid
flowchart TD
  A[Caller supplies hex or size] --> B{Valid input?}
  B -- hex invalid --> C[DomainError: invalid hex]
  B -- size not in 2..5 --> D[DomainError: invalid size]
  B -- hex valid --> E[Color value object with rgb/hsl/hex]
  B -- size valid --> F[PaletteSize value object]
  E --> G[Ready for wheel / harmony / naming stories]
  F --> G
```

---

#### 🤖 AI Agent Reference

**Must Read**:
- `docs/requirements.md` — SC-1 valid `#RRGGBB`; SC-2 sizes 2–5; FC-4 invalid hex unacceptable
- `docs/architecture/design/00-system-architecture-greenfield.md` — Color VO; PaletteSize; DomainError
- `docs/architecture/design/01-patterns-and-standards-greenfield.md` — domain purity (no React); DomainError pattern; Vitest AAA

**Description**:  
Implement pure domain modules with **zero** React/DOM imports. `Color` parses/validates `#RRGGBB`, exposes `toHex()`, `toRgb()`, `toHsl()`, and equality. Prefer storing normalized lowercase or uppercase hex consistently (document choice; tests lock it). Provide `rgbToHsl` / `hslToRgb` sufficient for later harmony hue rotation (HSL). `PaletteSize.from(n)` accepts only 2|3|4|5. Introduce shared `DomainError` in `color.ts` or a tiny `src/domain/errors.ts` — if adding `errors.ts`, note it was required for the story even if not listed in the graph; prefer colocating `DomainError` in `color.ts` and reusing from `palette-size.ts` to avoid undeclared files. Cover with Vitest.

**Acceptance Criteria**:
- [ ] `Color.fromHex(input: string): Color` validates `/^#[0-9A-Fa-f]{6}$/` after trim (define shorthand policy in tests)
- [ ] `color.toHex()` returns normalized `#RRGGBB`
- [ ] `color.toRgb()` returns `{ r,g,b }` 0–255 integers
- [ ] `color.toHsl()` returns `{ h,s,l }` with documented ranges (e.g. h 0–360, s/l 0–1 or 0–100 — lock in tests)
- [ ] `Color.equals` or structural equality works for same normalized hex
- [ ] `PaletteSize.from(n)` returns branded/value object; `.value` is 2|3|4|5
- [ ] Invalid inputs throw `DomainError` (or subclass) with message including the bad value
- [ ] Unit tests ≥85% on these domain files; all listed behaviors asserted
- [ ] No React imports in domain files

**RBAC Enforcement**:  
No role-differentiated access — single actor.

**System responses + error cases**:

| Trigger | Response | Side-effect |
|---------|----------|-------------|
| `Color.fromHex('#336699')` | Color instance; `toHex()` normalized | None |
| Repeat `fromHex('#336699')` (idempotent) | Equal Color | None |
| `fromHex('336699')` / `fromHex('#fff')` / garbage | throw `DomainError` | None |
| `fromHex(' #AABBCC ')` | Accept after trim **or** throw — choose one; test locks behavior (prefer trim then validate) | None |
| `PaletteSize.from(5)` | size 5 | None |
| `PaletteSize.from(1)` or `6` or `3.2` | throw `DomainError` | None |
| Unauthorized | N/A | None |

**QA-observable behaviour**:
- `npm test` shows passing suites for color + palette-size.
- A deliberately invalid hex in a test expects throw (not a returned Color).
- Size 2 and 5 succeed; 1 and 6 fail.
- **What does NOT change**: no UI files, no clipboard, no harmony algorithms beyond what Color math helpers provide.

**Prerequisites**: Story 1.0 Done (Vitest available). Does **not** require 1.1 (parallel in wave 2).

**Context**:  
`docs/architecture/design/00-system-architecture-greenfield.md`, `docs/architecture/design/01-patterns-and-standards-greenfield.md`, `docs/plans/dependency-graph.yml`

**Patterns**: Value Object; DomainError; pure domain; Vitest AAA — `docs/architecture/design/01-patterns-and-standards-greenfield.md`

**Steps**:

1. Implement `DomainError` and `Color` in `src/domain/color.ts`:
   ```ts
   export class DomainError extends Error {
     constructor(message: string) {
       super(message);
       this.name = 'DomainError';
     }
   }

   export type Rgb = { r: number; g: number; b: number };
   export type Hsl = { h: number; s: number; l: number };

   export class Color {
     private constructor(private readonly hex: string, private readonly rgb: Rgb) {}

     static fromHex(input: string): Color {
       const trimmed = input.trim();
       if (!/^#[0-9A-Fa-f]{6}$/.test(trimmed)) {
         throw new DomainError(`Invalid hex: ${input}`);
       }
       const normalized = trimmed.toUpperCase();
       const r = parseInt(normalized.slice(1, 3), 16);
       const g = parseInt(normalized.slice(3, 5), 16);
       const b = parseInt(normalized.slice(5, 7), 16);
       return new Color(normalized, { r, g, b });
     }

     toHex(): string {
       return this.hex;
     }

     toRgb(): Rgb {
       return { ...this.rgb };
     }

     toHsl(): Hsl {
       // standard RGB→HSL; h in [0,360), s/l in [0,1]
       // ...implement fully...
       return rgbToHsl(this.rgb);
     }

     equals(other: Color): boolean {
       return this.hex === other.hex;
     }
   }
   ```

2. Implement `PaletteSize` in `src/domain/palette-size.ts`:
   ```ts
   import { DomainError } from './color';

   export type PaletteSizeValue = 2 | 3 | 4 | 5;

   export class PaletteSize {
     private constructor(readonly value: PaletteSizeValue) {}

     static from(n: number): PaletteSize {
       if (n !== 2 && n !== 3 && n !== 4 && n !== 5) {
         throw new DomainError(`Invalid palette size: ${n}`);
       }
       return new PaletteSize(n);
     }
   }
   ```

3. Write tests (`color.test.ts`, `palette-size.test.ts`) covering happy path, normalization, invalid inputs, HSL round-trip sanity (e.g. pure red).

4. Run `npm test` and confirm coverage on these files ≥85%.

**Tests**:

```ts
import { describe, it, expect } from 'vitest';
import { Color, DomainError } from './color';
import { PaletteSize } from './palette-size';

describe('Color', () => {
  it('parses #RRGGBB and normalizes case', () => {
    const c = Color.fromHex('#aabbcc');
    expect(c.toHex()).toBe('#AABBCC');
  });

  it('rejects invalid hex', () => {
    expect(() => Color.fromHex('red')).toThrow(DomainError);
  });
});

describe('PaletteSize', () => {
  it('accepts 2..5', () => {
    expect(PaletteSize.from(3).value).toBe(3);
  });

  it('rejects out of range', () => {
    expect(() => PaletteSize.from(1)).toThrow(DomainError);
  });
});
```

Manual:
- N/A UI; attach Vitest output as evidence

**Quality**: ESLint 0; domain files React-free; tests pass; coverage ≥85% on touched domain files

**OUT**:  
❌ React components  
❌ Harmony strategies (story 3.1)  
❌ CSS naming (story 4.1)  
❌ Clipboard  
❌ Expanding into `src/ui/**`

**Evidence**:  
- Vitest output  
- Coverage report for `src/domain/color.ts` and `palette-size.ts`
