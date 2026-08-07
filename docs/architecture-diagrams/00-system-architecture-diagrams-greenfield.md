# Architecture Diagrams - Color Palette Component

**Source**: `docs/architecture/design/00-system-architecture-greenfield.md`  
**Generated**: 2026-07-16

> This file contains Mermaid diagrams extracted from the architecture document for easy preview.
> For full architecture details, refer to the source `.md` file.

---

## System Context Diagram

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

---

## Component Architecture Diagram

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

---

## Data Model / ER Diagram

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
