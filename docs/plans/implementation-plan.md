# Color Palette Component - Implementation Plan

**Project**: Color Palette Component | **Version**: 1.0 | **Created**: 2026-07-16  
**Author**: AIRE_PRODUCT_OWNER | **Status**: APPROVED — stories complete  
**BUILDID**: NO-CYCLE | **team_size**: 1

---

## Dependency Graph

> If the Mermaid drifts from the YAML, **the YAML wins**. Source: `docs/plans/dependency-graph.yml`.

```mermaid
graph TD
  subgraph W1["Wave 1"]
    S10["1.0 Root tooling seed"]
  end
  subgraph W2["Wave 2"]
    S11["1.1 Demo skeleton + stub ColorPalette"]
    S21["2.1 Color + PaletteSize domain"]
  end
  subgraph W3["Wave 3"]
    S22["2.2 Color wheel UI"]
    S31["3.1 Harmony + generatePalette"]
    S41["4.1 CSS nearest naming"]
  end
  subgraph W4["Wave 4"]
    S32["3.2 Size/harmony controls wired"]
  end
  subgraph W5["Wave 5"]
    S42["4.2 SwatchBar name + hex"]
  end
  subgraph W6["Wave 6"]
    S51["5.1 Copy hex + toast"]
  end
  subgraph W7["Wave 7"]
    S52["5.2 Library build + README"]
  end

  S10 --> S11
  S10 --> S21
  S11 --> S22
  S21 --> S22
  S21 --> S31
  S21 --> S41
  S22 --> S32
  S31 --> S32
  S32 --> S42
  S41 --> S42
  S42 --> S51
  S51 --> S52

  classDef w1 fill:#e3f2fd,stroke:#1565c0
  classDef w2 fill:#e8f5e9,stroke:#2e7d32
  classDef w3 fill:#fff3e0,stroke:#ef6c00
  classDef w4 fill:#f3e5f5,stroke:#7b1fa2
  classDef w5 fill:#e0f7fa,stroke:#00838f
  classDef w6 fill:#fce4ec,stroke:#c2185b
  classDef w7 fill:#efebe9,stroke:#5d4037
  class S10 w1
  class S11,S21 w2
  class S22,S31,S41 w3
  class S32 w4
  class S42 w5
  class S51 w6
  class S52 w7
```

| Wave | Stories | Notes |
|------|---------|-------|
| 1 | 1.0 | Root tooling seed (create shared configs once) |
| 2 | 1.1, 2.1 | Demo stub ∥ domain (disjoint files) |
| 3 | 2.2, 3.1, 4.1 | Wheel UI ∥ harmony ∥ naming (disjoint) |
| 4 | 3.2 | Wire controls to generatePalette |
| 5 | 4.2 | Swatch bar under wheel |
| 6 | 5.1 | Clipboard copy + toast |
| 7 | 5.2 | tsup export + README |

### Wave Workload Distribution (team_size: 1)

| Wave | Stories | Per Dev | Dev Assignments | Notes |
|------|---------|---------|-----------------|-------|
| 1 | 1 | 1 | Dev-1: [1.0] | ✅ |
| 2 | 2 | 2 | Dev-1: [1.1, 2.1] | ✅ Sequential on one dev |
| 3 | 3 | 3 | Dev-1: [2.2, 3.1, 4.1] | ✅ |
| 4 | 1 | 1 | Dev-1: [3.2] | ✅ |
| 5 | 1 | 1 | Dev-1: [4.2] | ✅ |
| 6 | 1 | 1 | Dev-1: [5.1] | ✅ |
| 7 | 1 | 1 | Dev-1: [5.2] | ✅ |

---

## 1. Overview

**Success Criteria**: SC-1…SC-7 from `docs/requirements.md` (wheel, sizes 2–5, harmony modes, swatch bar under wheel, name+hex, copy, npm React embed).

**Epic Breakdown**:
- Epic 1: Project Foundation — tooling + demo walking skeleton
- Epic 2: Base Color Wheel — Color domain + react-colorful selection
- Epic 3: Harmony Generation — strategies, size, controls wired
- Epic 4: Swatch Bar + Names — nearest CSS names + bar under wheel
- Epic 5: Copy & Ship — clipboard toast + library build/README

**Must Read (all stories)**:
- `docs/requirements.md`
- `docs/architecture/design/00-system-architecture-greenfield.md`
- `docs/architecture/design/01-patterns-and-standards-greenfield.md`
- `docs/ui-ux/ui-ux-spec.md` (UI stories)

---

## EPIC 1: PROJECT FOUNDATION

**Owner**: DEV | **Goal**: Runnable package + demo showing a stub ColorPalette  
**Completion**: `npm install` + demo loads stub component

| Story | Title | Objective |
|-------|-------|-----------|
| 1.0 | Root tooling seed | Create package.json, TS/Vite/ESLint/Prettier, gitignore, README stub |
| 1.1 | Demo walking skeleton with stub ColorPalette | Export stub component; Vite demo renders it |

---

## EPIC 2: BASE COLOR WHEEL

**Owner**: DEV | **Goal**: User picks a valid base `#RRGGBB` from the wheel  
**Completion**: Demo wheel updates displayed base hex

| Story | Title | Objective |
|-------|-------|-----------|
| 2.1 | Color and PaletteSize domain | Pure Color VO + size 2–5 validation + tests |
| 2.2 | Color wheel base selection UI | react-colorful HexColorPicker wired into ColorPalette |

---

## EPIC 3: HARMONY GENERATION

**Owner**: DEV | **Goal**: Size + harmony mode produce exactly N colors from base  
**Completion**: Changing size/mode regenerates palette preview

| Story | Title | Objective |
|-------|-------|-----------|
| 3.1 | Harmony strategies and generatePalette use case | complementary/analogous/triadic Strategy + use case |
| 3.2 | Size and harmony controls wired to palette | SegmentedControls drive generatePalette in UI |

---

## EPIC 4: SWATCH BAR + NAMES

**Owner**: DEV | **Goal**: Swatch bar under wheel shows name + hex per color  
**Completion**: Bar below wheel; each swatch labeled

| Story | Title | Objective |
|-------|-------|-----------|
| 4.1 | CSS nearest color naming | Catalog + nearest-name + resolve use case |
| 4.2 | SwatchBar with name and hex under wheel | Primitives + bar layout (SC-4/SC-5) |

---

## EPIC 5: COPY & SHIP

**Owner**: DEV | **Goal**: Copy hex works; package buildable for npm hosts  
**Completion**: Clipboard toast; `tsup` build + README usage

| Story | Title | Objective |
|-------|-------|-----------|
| 5.1 | Copy hex to clipboard with toast feedback | ClipboardPort + CopyButton + toast |
| 5.2 | Library build export and README | Public exports, tsup, consumer docs |

---

## QA Manual Testing Groups

| Group | Stories | Focus |
|-------|---------|-------|
| Foundation | 1.0, 1.1 | Install, demo boot |
| Wheel | 2.1, 2.2 | Hex validity, picker |
| Harmony | 3.1, 3.2 | Sizes 2–5, three modes |
| Swatches | 4.1, 4.2 | Names + bar under wheel |
| Ship | 5.1, 5.2 | Copy, package import |

---

## Quality Gates

**Per Story**: Patterns followed, tests pass, ESLint 0, AC met, coverage ≥85% on touched code  
**Per Epic**: Feature demoable  
**Final**: SC-1…SC-7 met, UAT on demo
