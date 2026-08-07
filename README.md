# Color Palette Component

## Overview

Embeddable React component for picking a base color and generating a design palette (2–5 colors) from color-theory harmony modes. A swatch bar shows each color with its nearest common/CSS name and hex value for reuse in host applications.

This package is currently `private: true`. Consume it via a local path or workspace link (for example `npm install ../color-palette-component`) rather than a public registry publish.

## Install

```bash
npm install color-palette-component
```

Or, while the package remains private, install from a local path / monorepo workspace that points at this repo after `npm run build`.

**Prerequisites:** Node.js, npm, and a host app that already provides React 18+ (see Peer dependencies). If the library build fails, ensure dependencies are installed (`npm install`) and that peer React packages are available to the host.

## Peer dependencies

React and ReactDOM are **peer dependencies** (`react` / `react-dom` `^18`). The host application must provide them — they are not bundled with this library.

`react-colorful` ships as a runtime dependency of this package (you do not need to install it separately for the color wheel).

## Demo

Run the Vite demo locally:

```bash
npm install
npm run dev
```

Opens the demo at `http://localhost:5173`.

## Usage

```tsx
import { ColorPalette } from 'color-palette-component';

export function App() {
  return (
    <ColorPalette
      defaultHex="#ff0000"
      defaultSize={5}
      defaultHarmony="analogous"
      onPaletteChange={(swatches) => {
        console.log(swatches);
      }}
      onCopy={(hex) => {
        console.log('copied', hex);
      }}
    />
  );
}
```

Minimal mount:

```tsx
import { ColorPalette } from 'color-palette-component';

<ColorPalette />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `defaultHex` | `string` | `#ff0000` | Initial base color (hex). Invalid values fall back to `#ff0000`. |
| `defaultSize` | `2 \| 3 \| 4 \| 5` | `5` | Initial palette size (number of swatches). |
| `defaultHarmony` | `'complementary' \| 'analogous' \| 'triadic'` | `analogous` | Initial harmony mode. |
| `onPaletteChange` | `(swatches: { hex: string; name: string; index: number }[]) => void` | — | Called when the generated palette changes. |
| `onCopy` | `(hex: string) => void` | — | Called after a swatch hex is copied to the clipboard. |
| `className` | `string` | — | Optional class name on the root element. |

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the Vite demo (`http://localhost:5173`) |
| `npm run build` | Build the library to `dist/` |
| `npm test` | Run unit tests (Vitest) |
| `npm run lint` | Run ESLint |

## License

UNLICENSED (private package). Not published to the public npm registry. Redistribution and licensing terms are owned by the package maintainers; contact the project owners before reuse outside this repository.
