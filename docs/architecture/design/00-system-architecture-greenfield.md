# System Architecture - Color Palette Component

**Date**: 2026-07-16  
**Author**: ARCHITECT  
**Status**: Approved  
**Version**: 1.0  
**Requirements**: `docs/requirements.md` (v1.0, Approved)

---

## Overview

### Purpose
Deliver an MVP **React npm package** that embeds a color wheel (react-colorful), generates a 2–5 color palette via color-theory harmony modes, and displays a swatch bar under the wheel with nearest CSS/common color names and hexadecimal values (copyable). A Vite demo app exercises the library for local validation and documentation.

### Architecture Style
**Client-only library (single package monolith)** — no backend, no database, no REST API. All logic runs in the browser (or host React tree). Public integration surface is the React component API (props/callbacks), not HTTP.

### Key Drivers
- Embeddable React/npm component (SC-7)
- react-colorful locked as the color wheel (stakeholder)
- Pure, testable color-harmony domain logic (Clean Architecture)
- Swatch bar UX: name + `#RRGGBB` + copy (SC-4, SC-5, SC-6)
- MVP: no auth, no persistence, no Pantone® branding

---

## Technology Stack

| Category | Technology | Version | Justification |
|----------|------------|---------|---------------|
| Language | TypeScript | 5.x | Typed public component API; safer library consumers |
| UI framework | React | 18+ (peer dependency) | Stakeholder requirement; host-app compatibility |
| Color picker | react-colorful | latest compatible | Stakeholder requirement |
| Demo bundler | Vite | 5.x / 6.x | Fast HMR demo app |
| Library bundler | tsup (or equivalent unbuild) | current | Dual ESM/CJS (or ESM-first) library output with types |
| Color domain math | Custom pure TypeScript (HSL/HSV + hex) | — | No heavy color libs; harmony rules stay in Domain |
| Color naming | Nearest CSS named-color (Euclidean RGB or HSL distance) | — | Meets SC-5 without brand databases |
| Clipboard | `navigator.clipboard.writeText` | Browser API | Modern copy; hex always visible as fallback |
| Unit/integration tests | Vitest + React Testing Library | current | Aligns with Vite; component + domain coverage ≥85% |
| Package layout | Single package (`src/` library + `demo/`) | — | MVP simplicity vs monorepo |

---

## System Context

```mermaid
C4Context
  title System Context - Color Palette Component

  Person(user, "User", "Any person using the demo or a host app")
  Person(dev, "Host App Developer", "Integrates the npm package")

  System(palette, "Color Palette Component", "React library: wheel, harmony palette, swatch bar")

  System_Ext(host, "Host React Application", "Consumes the package via npm")
  System_Ext(browser, "Web Browser", "Clipboard API, rendering")

  Rel(user, palette, "Selects base color, size, harmony; copies hex")
  Rel(user, host, "Uses host UI that embeds the component")
  Rel(dev, host, "Imports and configures ColorPalette")
  Rel(host, palette, "Renders as React child")
  Rel(palette, browser, "Writes hex to clipboard; paints UI")
```

### Actors
| Actor | Type | Interaction |
|-------|------|-------------|
| User | Human | Uses wheel, size, harmony, views/copies swatches |
| Host App Developer | Human | Installs package, imports `ColorPalette`, wires props |
| Host React Application | External system | Embeds the component |
| Web Browser | External platform | DOM, clipboard |

### Data flows
1. User changes wheel → base hex → regenerate palette → update swatches + optional `onPaletteChange`.
2. User changes size/harmony → regenerate from current base → update UI.
3. User copies swatch → clipboard receives exact `#RRGGBB`.

No network calls in MVP.

---

## Component Architecture

Layers follow Clean Architecture: **dependencies point inward**. Domain has zero React/DOM imports.

```mermaid
flowchart TB
  subgraph Presentation["Infrastructure / Presentation"]
    Demo[Demo App - Vite]
    CP[ColorPalette React Component]
    Wheel[react-colorful HexColorPicker]
    Bar[SwatchBar UI]
    Controls[Size + Harmony Controls]
  end

  subgraph Application["Application Layer"]
    GenUC[GeneratePaletteUseCase]
    NameUC[ResolveColorNameUseCase]
    CopyUC[CopyHexUseCase]
  end

  subgraph Domain["Domain Layer - pure"]
    ColorVO[Color value object]
    Harmony[HarmonyMode + generators]
    SizeVO[PaletteSize 2-5]
    NameMap[CssNamedColorCatalog + nearest match]
  end

  Demo --> CP
  CP --> Wheel
  CP --> Controls
  CP --> Bar
  CP --> GenUC
  CP --> NameUC
  CP --> CopyUC
  GenUC --> ColorVO
  GenUC --> Harmony
  GenUC --> SizeVO
  NameUC --> ColorVO
  NameUC --> NameMap
  CopyUC --> ColorVO
```

### Component responsibilities

| Component | Layer | Responsibility |
|-----------|-------|----------------|
| `ColorPalette` | Presentation | Orchestrates UI state; wires props; layout (wheel above, bar below) |
| `HexColorPicker` (react-colorful) | Presentation | Base color selection |
| Size / Harmony controls | Presentation | User selects palette size and harmony mode |
| `SwatchBar` / `Swatch` | Presentation | Renders color chip, name, hex, copy affordance |
| `GeneratePaletteUseCase` | Application | Input: base Color, HarmonyMode, PaletteSize → list of Colors |
| `ResolveColorNameUseCase` | Application | Input: Color → nearest CSS/common name string |
| `CopyHexUseCase` | Application | Input: Color → write `#RRGGBB` via clipboard port |
| `Color` | Domain | Parse/format hex; convert RGB ↔ HSL; equality/validation |
| Harmony generators | Domain | complementary, analogous, triadic (+ optional extras if documented) |
| `PaletteSize` | Domain | Constrains size to 2 \| 3 \| 4 \| 5 |
| CSS name catalog | Domain | Static named-color table + distance function |

### Suggested package structure
```
src/
  domain/
    color.ts
    palette-size.ts
    harmony/
      types.ts
      complementary.ts
      analogous.ts
      triadic.ts
      index.ts
    naming/
      css-named-colors.ts
      nearest-name.ts
  application/
    generate-palette.ts
    resolve-color-name.ts
    copy-hex.ts
    ports/clipboard.ts
  ui/
    ColorPalette.tsx
    SwatchBar.tsx
    Swatch.tsx
    controls/
  index.ts                 # public exports
demo/
  index.html
  main.tsx
  App.tsx
```

---

## Data Model

No persistent store. In-memory domain model only.

```mermaid
erDiagram
  COLOR_PALETTE_STATE ||--|| COLOR : "has base"
  COLOR_PALETTE_STATE ||--|{ SWATCH : "contains 2-5"
  COLOR_PALETTE_STATE }|--|| HARMONY_MODE : "uses"
  COLOR_PALETTE_STATE }|--|| PALETTE_SIZE : "uses"
  SWATCH ||--|| COLOR : "color"
  SWATCH ||--|| COLOR_NAME : "display name"

  COLOR_PALETTE_STATE {
    string baseHex
    string harmonyMode
    int size
  }

  COLOR {
    string hex PK
    int r
    int g
    int b
    float h
    float s
    float l
  }

  SWATCH {
    string hex
    string name
    int index
  }

  HARMONY_MODE {
    string id PK
    string label
  }

  PALETTE_SIZE {
    int value PK
  }

  COLOR_NAME {
    string cssName
  }
```

### Entities / value objects
| Name | Fields | Rules |
|------|--------|-------|
| `Color` | hex, rgb, hsl | Hex must match `#RRGGBB` (normalized uppercase or lowercase consistently) |
| `PaletteSize` | 2 \| 3 \| 4 \| 5 | Reject other values |
| `HarmonyMode` | `complementary` \| `analogous` \| `triadic` (+ optional documented) | Must regenerate when base/size changes |
| `Swatch` | color + name + index | Name from nearest CSS match; always non-empty (fallback e.g. `"Custom"` if needed) |
| `Palette` | ordered Swatch[N] | `length === size`; index 0 typically base |

---

## API Design

MVP has **no HTTP API**. The public contract is the React component (and exported domain helpers if useful for hosts).

### `ColorPalette` props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `defaultHex` | `string` | No | Initial base color (`#RRGGBB`). Default e.g. `#ff0000` |
| `defaultSize` | `2 \| 3 \| 4 \| 5` | No | Initial palette length. Default `5` |
| `defaultHarmony` | `HarmonyMode` | No | Initial mode. Default `analogous` (or documented default) |
| `className` | `string` | No | Host styling hook |
| `onPaletteChange` | `(swatches: SwatchDto[]) => void` | No | Fires when palette regenerates |
| `onCopy` | `(hex: string) => void` | No | Optional host notification after successful copy |

```ts
type SwatchDto = {
  hex: string;   // "#RRGGBB"
  name: string;  // nearest CSS/common name
  index: number;
};

type HarmonyMode = 'complementary' | 'analogous' | 'triadic';
```

### Success / error behaviors (client-side)
| Scenario | Behavior |
|----------|----------|
| Invalid `defaultHex` | Normalize or fall back to default; do not crash |
| Invalid size prop | Clamp/reject to nearest valid or default `5` |
| Clipboard denied | Keep hex visible; surface non-blocking UI feedback (toast/label) |
| Harmony produces near-duplicates | Domain may adjust lightness/saturation slightly; still return exactly N swatches |

### Optional exported pure API (for tests / advanced hosts)
```ts
generatePalette(baseHex: string, mode: HarmonyMode, size: 2|3|4|5): SwatchDto[]
resolveColorName(hex: string): string
```

---

## Security Design

| Concern | Approach |
|---------|----------|
| Authentication | None — reconciles with Roles & Permissions Matrix (`User` only, auth source None) |
| Authorization | All permission keys (`palette:*`) available to every visitor; no RBAC enforcement layer in MVP |
| Data protection | No PII stored; no secrets; no network |
| Clipboard | Writes only the displayed hex string |
| XSS | React escaping for names/hex; do not `dangerouslySetInnerHTML` for color names |
| Supply chain | Pin dependencies; React as peerDependency |
| Host responsibility | HTTPS recommended so Clipboard API works; CSP owned by host |

**Roles reconciliation:** Identical to `docs/requirements.md` — single role **User**. No new roles introduced.

---

## Error Handling

| Category | Examples | Strategy |
|----------|----------|----------|
| Validation | Bad hex, bad size | Coerce to safe defaults; log in dev |
| Environment | Clipboard permission denied | Fallback: hex remains selectable/visible; show brief error state on copy button |
| Domain | Degenerate harmony (grays) | Still emit N swatches; names may cluster (documented limitation) |
| Build/package | Missing peer React | Document peer deps; fail clearly at install/build |

No retry loops (no network). No circuit breakers.

---

## Observability (MVP)

| Area | Approach |
|------|----------|
| Logging | Optional `debug` prop or `console` in development only; silent in production library default |
| Metrics | None in library MVP; host may track `onPaletteChange` / `onCopy` |
| Alerting | N/A (no service) |
| Monitoring | Demo + CI tests as quality signal |

---

## Harmony Generation (domain sketch)

| Mode | Rule (HSL hue space) |
|------|----------------------|
| `complementary` | Base + opposite (~180°) plus intermediates as needed to fill size |
| `analogous` | Base ± small hue deltas (e.g. 30°) spaced to fill size |
| `triadic` | Base + 120° + 240°; for size 2/4/5 pick/distribute per documented algorithm |

Exact spacing constants are implementation details but **must be unit-tested** and documented in patterns/story AC.

---

## Technical Decisions (ADRs)

### ADR-001: Client-only library vs SPA+API
- **Options:** (A) Client-only npm package (B) SPA + backend (C) Micro-frontends  
- **Decision:** A  
- **Rationale:** Requirements forbid backend; embed target is React hosts  
- **Consequences:** No saved palettes until a future service is added

### ADR-002: TypeScript
- **Options:** TypeScript vs JavaScript  
- **Decision:** TypeScript  
- **Rationale:** Stable public props/types for npm consumers  

### ADR-003: Pure custom color math vs chroma.js / culori
- **Options:** (A) Pure custom HSL (B) chroma.js (C) culori  
- **Decision:** A  
- **Rationale:** Small MVP surface; domain stays dependency-free and easy to test  

### ADR-004: Color naming via nearest CSS keyword
- **Options:** (A) Nearest CSS named colors (B) `color-namer` package (C) Hex only  
- **Decision:** A  
- **Rationale:** Meets SC-5 without extra deps; hex remains source of truth  

### ADR-005: Vite demo + tsup library build
- **Options:** (A) Vite+tsup (B) Webpack (C) CRA  
- **Decision:** A  
- **Rationale:** Fast DX; standard modern library packaging  

### ADR-006: Vitest + Testing Library
- **Options:** Vitest vs Jest  
- **Decision:** Vitest  
- **Rationale:** Aligns with Vite; covers domain + UI  

### ADR-007: Single package layout
- **Options:** Single package vs monorepo  
- **Decision:** Single package with `src/` + `demo/`  
- **Rationale:** MVP simplicity  

---

## Requirements Traceability

| Requirement | Architecture coverage |
|-------------|----------------------|
| SC-1 Wheel base color | `ColorPalette` + react-colorful |
| SC-2 Sizes 2–5 | `PaletteSize` + controls + `GeneratePaletteUseCase` |
| SC-3 Harmony modes | Domain harmony generators |
| SC-4 Swatch bar under wheel | UI layout contract |
| SC-5 Name + hex | `ResolveColorNameUseCase` + `Swatch` |
| SC-6 Copy hex | `CopyHexUseCase` + clipboard port |
| SC-7 npm React embed | Package exports + peer React + demo |

---

## Approval

| Role | Date | Status |
|------|------|--------|
| Stakeholder | 2026-07-16 | Approved (chat) |
| ARCHITECT | 2026-07-16 | Approved |
