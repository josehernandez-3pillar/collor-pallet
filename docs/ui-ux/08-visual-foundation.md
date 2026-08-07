# Visual Foundation Checkpoint

**Date**: 2026-07-16  
**Author**: UI_UX_DESIGNER  
**Checkpoint**: Step 08  
**Design system**: Approved (Step 05)

---

## Design tokens (approved)

| Token | Value |
|-------|--------|
| Primary | `#0D9488` |
| Secondary | `#134E4A` |
| Success | `#4CAF50` |
| Error | `#F44336` |
| Warning | `#FF9800` |
| Background | `#FAFAFA` |
| Surface | `#FFFFFF` |
| Text primary | `#212121` |
| Text secondary | `#757575` |
| Spacing base | 8px |
| Spacing scale (lg) | 4, 8, 16, 24, 32, 48, 64 |
| Font | Roboto, system-ui, sans-serif |
| Base size | 16px |
| Type scale (lg) | 12, 14, 16, 20, 24, 32 |
| Weights | 400, 500, 600, 700 |
| Elevation | 0, 1, 2, 4, 8, 16 |
| Icons | Lucide outlined |
| Density | Low |

---

## Component hierarchy

### Atoms
- Swatch chip (color fill)
- Label (color name, hex)
- CopyButton
- SegmentedControl segment
- Spinner
- Inline hex text

### Molecules
- Swatch (chip + name + hex + CopyButton)
- SizeSegmentedControl (2|3|4|5)
- HarmonySegmentedControl (complementary|analogous|triadic)
- Toast (success/error)
- InlineFeedback (optional local confirm)

### Organisms
- ColorWheelBlock (react-colorful HexColorPicker + optional base hex readout)
- SwatchBar (horizontal/wrapping row of Swatch)
- ColorPalette (wheel → controls → bar)
- DemoShell (fixed sidebar + main canvas hosting ColorPalette)

---

## Grid system
- Desktop (primary): 12-column conceptually; component max-width centered (~480–560px content column for low density)
- Tablet: N/A (desktop-only target) — still fluid width if host shrinks
- Mobile: N/A as target; if constrained, stack controls full-width, swatches wrap

## Elevation / depth
- Demo surface: elevation 1
- ColorPalette card: elevation 2
- Toast: elevation 8
- Swatch chips: elevation 0–1 (border, not heavy shadow — swatch color is the focus)

---

## Layout composition (mandatory)
```
[ DemoShell sidebar | main ]
                  ┌─────────────────────┐
                  │  ColorWheelBlock    │
                  │  Size + Harmony     │
                  │  SwatchBar (below)  │
                  └─────────────────────┘
```
Wheel always above swatch bar (SC-4).

---

## Responsive strategy (desktop-only)

| Item | Rule |
|------|------|
| Breakpoints | lg 1024 / xl 1280 (sm/md unused as targets) |
| Navigation | Demo: fixed sidebar; Component: none |
| Grid | 12-col content; component column centered |
| Content | max_width_centered |
| Touch targets | desktop_min 32px (non-touch primary) |
| SwatchBar | horizontal row; wrap if needed |
| Controls | SegmentedControls full width of component column |
| Tables/Modals/Forms/Charts | N/A |

---

## Feature → component map

| Feature | Components |
|---------|------------|
| Base color select | ColorWheelBlock (react-colorful) |
| Palette size | SizeSegmentedControl |
| Harmony mode | HarmonySegmentedControl |
| Swatch bar | SwatchBar → Swatch |
| Copy hex | CopyButton + Toast |
| Loading | Spinner overlay/inline on regenerating region |
| Demo host | DemoShell |

---

## UX patterns (Step 10 — pending approval)

| Pattern | Definition |
|---------|------------|
| Validation | on-change for size/harmony (discrete controls); wheel continuous; invalid defaultHex coerced silently to `#ff0000` |
| Error display | Toast top-right (clipboard denied, unexpected failure) |
| Success feedback | Toast “Copied #RRGGBB” (~2s) |
| Loading states | Spinner on regenerating region if work > ~100ms; prefer instant update |
| Navigation | Demo: fixed sidebar; Component: none |
| Data density | Low — spacious padding (24–32px), large swatch chips |
| Bulk actions | N/A |
| Search/filter | N/A |
