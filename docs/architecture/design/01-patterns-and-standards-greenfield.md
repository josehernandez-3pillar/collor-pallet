# Patterns & Standards - Color Palette Component

**Date**: 2026-07-16  
**Author**: ARCHITECT  
**Status**: Approved  
**Version**: 1.0  
**Architecture**: `docs/architecture/design/00-system-architecture-greenfield.md`  
**Requirements**: `docs/requirements.md`

---

## 1. Project Structure

### 1.1 Folder layout

```
/
├── src/
│   ├── domain/           # Pure TS — no React, no DOM
│   │   ├── color.ts
│   │   ├── palette-size.ts
│   │   ├── harmony/
│   │   │   ├── types.ts
│   │   │   ├── complementary.ts
│   │   │   ├── analogous.ts
│   │   │   ├── triadic.ts
│   │   │   └── index.ts      # Strategy registry / factory
│   │   └── naming/
│   │       ├── css-named-colors.ts
│   │       └── nearest-name.ts
│   ├── application/      # Use cases; depends on domain + ports only
│   │   ├── generate-palette.ts
│   │   ├── resolve-color-name.ts
│   │   ├── copy-hex.ts
│   │   └── ports/
│   │       └── clipboard.ts  # Interface only
│   ├── ui/               # React components
│   │   ├── ColorPalette.tsx
│   │   ├── SwatchBar.tsx
│   │   ├── primitives/   # Shared UI primitives (see catalogue)
│   │   └── controls/
│   ├── infrastructure/   # Adapters (clipboard browser impl)
│   │   └── clipboard-browser.ts
│   └── index.ts          # Public package exports
├── demo/                 # Vite demo app (not published)
├── src/**/*.test.ts(x)   # Co-located unit tests OR __tests__/ — pick one; prefer co-located
├── docs/                 # AIRE docs (existing)
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── vite.config.ts        # demo + vitest
└── README.md
```

### 1.2 Naming conventions

| Kind | Convention | Example |
|------|------------|---------|
| Files (TS modules) | `kebab-case.ts` | `generate-palette.ts` |
| React components | `PascalCase.tsx` | `ColorPalette.tsx` |
| Types / interfaces | `PascalCase` | `HarmonyMode`, `SwatchDto` |
| Functions / hooks | `camelCase` | `generatePalette`, `usePaletteState` |
| Constants | `UPPER_SNAKE` or `camelCase` for exported maps | `CSS_NAMED_COLORS` |
| Test files | `<module>.test.ts(x)` co-located | `color.test.ts` |

### 1.3 Module organization & dependency rule

```
ui → application → domain
ui → infrastructure (adapters only)
infrastructure → application/ports (implements interfaces)
domain → (nothing outside domain)
```

**DO**
```ts
// application/generate-palette.ts
import { Color } from '../domain/color';
import { generateHarmony } from '../domain/harmony';
```

**DON'T**
```ts
// domain/harmony/analogous.ts
import { HexColorPicker } from 'react-colorful'; // ❌ Domain must stay pure
```

### 1.4 Imports & formatting

1. External packages (`react`, `react-colorful`)
2. Blank line
3. Internal absolute/alias imports (`@/domain/...` if configured) or relative
4. Type-only imports: `import type { ... }`

- Formatter: Prettier (default)
- Linter: ESLint + `@typescript-eslint`
- Max file length guideline: **~300 lines**; split when larger
- Max function guideline: **~30 lines**; extract helpers

### 1.5 Dependency management

| Dependency | Type | Notes |
|------------|------|-------|
| `react`, `react-dom` | **peerDependencies** | Do not bundle into library |
| `react-colorful` | **dependencies** | Required at runtime for the wheel |
| `vitest`, `@testing-library/*`, `tsup`, `vite`, `typescript` | **devDependencies** | Build/test only |

No hardcoded secrets. No `.env` secrets in the library; demo may use non-secret defaults only.

---

## 2. UI Primitive Catalogue

> **Rule:** A UI piece with **no business/domain logic** that is reusable across **two or more** features/screens → **must** live in `src/ui/primitives/`. Creating such a primitive inside a feature-only folder is a **violation**.

| Primitive | Location | Responsibility | Not allowed |
|-----------|----------|----------------|-------------|
| `Swatch` | `src/ui/primitives/Swatch.tsx` | Color chip + optional name/hex slots; presentational | Harmony math, clipboard side effects without props |
| `IconButton` / `CopyButton` | `src/ui/primitives/CopyButton.tsx` | Accessible button for copy affordance | Calling domain generators |
| `SegmentedControl` | `src/ui/primitives/SegmentedControl.tsx` | Size (2–5) or mode selector chrome | Knowing color theory |
| `Toast` / `InlineFeedback` | `src/ui/primitives/InlineFeedback.tsx` | Brief copy success/error message | Persisting state server-side |

**Feature composites** (may contain orchestration, live under `src/ui/` not primitives):
- `ColorPalette` — wires wheel + controls + bar + use cases
- `SwatchBar` — maps swatch DTOs to `Swatch` primitives
- Controls wrappers that bind harmony/size to component state

**Documentation:** Prefer Storybook (or a `demo/` section per primitive) so DEV can visually verify primitives. Every UI-touching story must list this catalogue as required context.

**DO**
```tsx
// ui/SwatchBar.tsx — composite uses primitive
import { Swatch } from './primitives/Swatch';

export function SwatchBar({ items, onCopy }: Props) {
  return (
    <div className="swatch-bar" role="list">
      {items.map((s) => (
        <Swatch key={s.hex} hex={s.hex} name={s.name} onCopy={() => onCopy(s.hex)} />
      ))}
    </div>
  );
}
```

**DON'T**
```tsx
// ❌ Duplicating a one-off chip inside ColorPalette with copy+name markup
// that will be needed again in SwatchBar / Storybook
```

---

## 3. Coding Patterns

### 3.1 Strategy — harmony generation

Harmony modes are strategies registered by id (extends without modifying callers).

**DO**
```ts
// domain/harmony/types.ts
export type HarmonyMode = 'complementary' | 'analogous' | 'triadic';

export interface HarmonyStrategy {
  readonly id: HarmonyMode;
  generate(base: Color, size: PaletteSize): Color[];
}

// domain/harmony/index.ts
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

**DON'T**
```ts
function generate(mode: string, base: Color, size: number) {
  if (mode === 'complementary') { /* ... */ }
  else if (mode === 'analogous') { /* ... */ }
  else if (mode === 'triadic') { /* ... */ }
  // ❌ Must edit this function for every new mode
}
```

### 3.2 Port / Adapter — clipboard

**DO**
```ts
// application/ports/clipboard.ts
export interface ClipboardPort {
  writeText(text: string): Promise<void>;
}

// infrastructure/clipboard-browser.ts
export const browserClipboard: ClipboardPort = {
  async writeText(text) {
    await navigator.clipboard.writeText(text);
  },
};

// application/copy-hex.ts
export async function copyHex(color: Color, clipboard: ClipboardPort): Promise<void> {
  await clipboard.writeText(color.toHex());
}
```

**DON'T**
```ts
// application/copy-hex.ts
export async function copyHex(color: Color) {
  await navigator.clipboard.writeText(color.toHex()); // ❌ Hard-wires DOM; hard to unit test
}
```

### 3.3 Error handling

| Type | When | Example |
|------|------|---------|
| `DomainError` | Invalid hex, size, unknown mode | Throw in domain; UI maps to fallback/message |
| `ClipboardError` | Permission denied / API missing | Catch in UI; show feedback; hex still visible |

**DO**
```ts
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export function Color_fromHex(input: string): Color {
  const normalized = normalizeHex(input);
  if (!normalized) throw new DomainError(`Invalid hex: ${input}`);
  return Color.create(normalized);
}

// UI boundary
try {
  setBase(Color_fromHex(value));
} catch (e) {
  if (e instanceof DomainError) setBase(Color_fromHex('#ff0000')); // safe default
  else throw e;
}
```

**DON'T**
```ts
catch (e) {
  console.log(e); // swallow
  return null;    // ❌ Ambiguous failure
}
```

### 3.4 Logging

MVP library: **silent by default**. Optional `debug?: boolean` on `ColorPalette`.

| Level | Use |
|-------|-----|
| `debug` | Dev-only regeneration traces when `debug` prop true |
| `warn` | Clipboard failure, invalid prop coercion |
| `error` | Unexpected invariant violations |

**Never log:** secrets (none expected), full clipboard contents beyond hex already on screen, PII (none in MVP).

**DO**
```ts
if (debug) console.debug('[ColorPalette]', { mode, size, baseHex });
```

**DON'T**
```ts
console.log('user pasted', anythingFromHost); // ❌ Noisy / potentially sensitive host data
```

### 3.5 Database access pattern

**N/A — no database in MVP.** Do not introduce ORM, repositories, or persistence without a requirements change (`aire-drift`).

### 3.6 API design pattern (component contract)

Public API = React props + exported pure functions. No REST.

**DO**
```ts
export type SwatchDto = { hex: string; name: string; index: number };

export type ColorPaletteProps = {
  defaultHex?: string;
  defaultSize?: 2 | 3 | 4 | 5;
  defaultHarmony?: HarmonyMode;
  className?: string;
  debug?: boolean;
  onPaletteChange?: (swatches: SwatchDto[]) => void;
  onCopy?: (hex: string) => void;
};
```

Validate/coerce at the UI boundary; keep domain strict.

**DON'T**
```tsx
<ColorPalette config={{ ...hugeUnTypedBag }} /> // ❌ Opaque bags without types
```

### 3.7 Configuration pattern

| Source | Use |
|--------|-----|
| Component props | Runtime defaults for host |
| `package.json` `peerDependencies` | React version range |
| Demo `.env` | Only non-secret demo flags if needed |

**DO:** document defaults in README (`defaultHex = #ff0000`, `defaultSize = 5`, `defaultHarmony = analogous`).  
**DON'T:** hardcode API keys or tokens (none required — and forbidden by project security rules).

---

## 4. Testing Patterns

### 4.1 Unit tests (Vitest)

- Co-locate: `color.test.ts` next to `color.ts`
- Naming: `describe('Color')` / `it('normalizes lowercase hex to #RRGGBB')`
- Structure: **Arrange → Act → Assert**

**DO**
```ts
import { describe, it, expect } from 'vitest';
import { generateHarmony } from './index';
import { Color } from '../color';
import { PaletteSize } from '../palette-size';

describe('analogous harmony', () => {
  it('returns exactly N colors for size 5', () => {
    const base = Color.fromHex('#336699');
    const size = PaletteSize.from(5);
    const result = generateHarmony('analogous', base, size);
    expect(result).toHaveLength(5);
    expect(result[0].toHex()).toBe('#336699');
  });
});
```

**Mocking:** Mock `ClipboardPort` in application tests; never mock domain math.

**DON'T**
```ts
it('works', () => {
  expect(generateHarmony('analogous', base, size)).toBeTruthy(); // ❌ Weak assertion
});
```

### 4.2 Integration / component tests

- React Testing Library + Vitest
- Render `ColorPalette` with a fake clipboard port injected (or mock `navigator.clipboard`)
- Assert swatch count, name+hex visibility, copy callback

**DO**
```tsx
it('shows 3 swatches when size 3 selected', async () => {
  render(<ColorPalette defaultSize={3} defaultHex="#ff0000" />);
  expect(await screen.findAllByRole('listitem')).toHaveLength(3);
});
```

No real database. No network. Cleanup via RTL `cleanup` (automatic in Vitest RTL setup).

### 4.3 Coverage

| Gate | Target |
|------|--------|
| Unit + component coverage | **≥85%** |
| Must test | Domain harmony for sizes 2–5 × modes; hex parse; nearest name; copy use case; ColorPalette layout/regeneration |
| May skip | Pure presentational className churn; Vite demo bootstrap |

Enforce via Vitest coverage thresholds in CI/`package.json`.

---

## 5. Documentation Standards

| Artifact | Standard |
|----------|----------|
| Code comments | Explain **why**, not what; no commented-out code |
| Public functions | Exported domain/application APIs get brief JSDoc |
| README | Install, peer deps, basic `<ColorPalette />` example, props table |
| Stories / AIRE | UI stories must reference this patterns doc + primitive catalogue |

---

## 6. File / Module Boundary Map

Authoritative map for `docs/plans/dependency-graph.yml` (`files_touched` / `shared_files`).

| Concern | Owning files / globs |
|---------|----------------------|
| Color value object / hex-RGB-HSL | `src/domain/color.ts` |
| Palette size validation | `src/domain/palette-size.ts` |
| Harmony strategies | `src/domain/harmony/**` |
| CSS name catalog + nearest match | `src/domain/naming/**` |
| Generate palette use case | `src/application/generate-palette.ts` |
| Resolve color name use case | `src/application/resolve-color-name.ts` |
| Copy hex use case | `src/application/copy-hex.ts` |
| Clipboard port | `src/application/ports/clipboard.ts` |
| Clipboard browser adapter | `src/infrastructure/clipboard-browser.ts` |
| Main component | `src/ui/ColorPalette.tsx` |
| Swatch bar composite | `src/ui/SwatchBar.tsx` |
| UI primitives | `src/ui/primitives/**` |
| Size / harmony controls | `src/ui/controls/**` |
| Public exports | `src/index.ts` |
| Demo app | `demo/**` |
| Unit/component tests | `src/**/*.test.ts`, `src/**/*.test.tsx` |

### Shared files (cross-concern — plan workflow must list these)

| File | Why shared |
|------|------------|
| `src/index.ts` | Public export surface for all features |
| `package.json` / `package-lock.json` (or `pnpm-lock.yaml`) | Dependencies for all concerns |
| `tsconfig.json` | Compiler options project-wide |
| `tsup.config.ts` | Library build entrypoints |
| `vite.config.ts` | Demo + Vitest config |
| `src/ui/ColorPalette.tsx` | Composes wheel, controls, bar, use cases |
| `README.md` | Consumer-facing API docs |

Unavoidable cross-concern: `ColorPalette.tsx` is the composition root — keep it thin (wire props → use cases → primitives); do not put harmony math here.

---

## 7. Quality Checklist (DEV)

- [ ] Domain modules import no React/DOM
- [ ] New harmony mode added via Strategy registration, not `if/else` chains
- [ ] Clipboard accessed only through `ClipboardPort`
- [ ] New shared visuals land in `src/ui/primitives/`
- [ ] Props/public exports typed; no `any` on public API
- [ ] Unit tests for changed domain logic; component tests for UI behavior
- [ ] Coverage ≥85% on touched packages
- [ ] No hardcoded credentials
- [ ] Hex outputs always valid `#RRGGBB`
- [ ] Swatch bar remains **below** the color wheel
- [ ] Boundary map updated if new top-level concerns appear

---

## 8. Design Patterns Used (summary)

| Pattern | Where |
|---------|-------|
| Strategy | Harmony generators |
| Port/Adapter | Clipboard |
| Value Object | `Color`, `PaletteSize` |
| Use Case | application layer functions |
| Composite + Primitives | `SwatchBar` / `ColorPalette` vs `Swatch` |

Avoid Singleton for clipboard or catalogs (prefer plain modules/exports).

---

## Approval

| Role | Date | Status |
|------|------|--------|
| Stakeholder | 2026-07-16 | Approved (chat) |
| ARCHITECT | 2026-07-16 | Approved |
