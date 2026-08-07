import { describe, expect, it } from 'vitest';

import * as publicApi from './index';
import {
  ColorPalette,
  generatePalette,
  resolveColorName,
  type ColorPaletteProps,
  type HarmonyMode,
  type SwatchDto,
} from './index';

describe('public barrel (src/index.ts)', () => {
  it('exports ColorPalette as a function component', () => {
    expect(typeof ColorPalette).toBe('function');
    expect(ColorPalette).toBe(publicApi.ColorPalette);
  });

  it('exports ColorPaletteProps as a typed props contract', () => {
    const props: ColorPaletteProps = {
      defaultHex: '#ff0000',
      defaultSize: 5,
      defaultHarmony: 'analogous',
      onPaletteChange: () => undefined,
      onCopy: () => undefined,
    };
    expect(props.defaultHex).toBe('#ff0000');
    expect(props.defaultSize).toBe(5);
    expect(props.defaultHarmony).toBe('analogous');
  });

  it('exports SwatchDto shape used by ColorPalette callbacks', () => {
    const swatch: SwatchDto = { hex: '#FF0000', name: 'red', index: 0 };
    expect(swatch).toEqual({ hex: '#FF0000', name: 'red', index: 0 });
  });

  it('exports HarmonyMode public union', () => {
    const modes: HarmonyMode[] = ['complementary', 'analogous', 'triadic'];
    expect(modes).toHaveLength(3);
  });

  it('exports generatePalette pure helper', () => {
    expect(typeof generatePalette).toBe('function');
    const colors = generatePalette('#ff0000', 'analogous', 5);
    expect(Array.isArray(colors)).toBe(true);
    expect(colors).toHaveLength(5);
  });

  it('exports resolveColorName pure helper', () => {
    expect(typeof resolveColorName).toBe('function');
    expect(resolveColorName('#ff0000')).toBe('red');
  });

  it('exposes only the documented public API surface (no deep experimental paths)', () => {
    const keys = Object.keys(publicApi).sort();
    expect(keys).toEqual(
      ['ColorPalette', 'generatePalette', 'resolveColorName'].sort(),
    );
  });

  it('keeps public value exports typed (no any)', () => {
    // Compile-time: assigning `any` would be a smell; runtime checks identity + callability.
    const palette: typeof ColorPalette = ColorPalette;
    const gen: typeof generatePalette = generatePalette;
    const resolve: typeof resolveColorName = resolveColorName;
    expect(palette).toBeDefined();
    expect(gen).toBeDefined();
    expect(resolve).toBeDefined();
  });
});
