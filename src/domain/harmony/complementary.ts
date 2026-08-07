/**
 * Complementary harmony strategy.
 * Hue rule: base + COMPLEMENTARY_HUE_OFFSET (180°); fill N by evenly
 * spacing hues along the arc from base to complementary.
 * Pure domain — no React/DOM.
 *
 * HarmonyStrategy contract (integrator owns ./types):
 *   { readonly id: HarmonyMode; generate(base, size): Color[] }
 */

import { Color, hslToRgb } from '../color';
import type { PaletteSize } from '../palette-size';

/** Degrees from base hue to its complementary opposite on the color wheel. */
export const COMPLEMENTARY_HUE_OFFSET = 180;

function colorFromHsl(h: number, s: number, l: number): Color {
  const { r, g, b } = hslToRgb(h, s, l);
  const toByte = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();
  return Color.fromHex(`#${toByte(r)}${toByte(g)}${toByte(b)}`);
}

export const complementaryStrategy = {
  id: 'complementary' as const,

  generate(base: Color, size: PaletteSize): Color[] {
    const n = size.value;
    const { h, s, l } = base.toHsl();
    const result: Color[] = [base];

    // Evenly distribute remaining slots along the arc [0°, 180°].
    // i = n-1 → hue offset = COMPLEMENTARY_HUE_OFFSET (exact complementary).
    for (let i = 1; i < n; i++) {
      const hueOffset = (COMPLEMENTARY_HUE_OFFSET * i) / (n - 1);
      const hue = (((h + hueOffset) % 360) + 360) % 360;
      result.push(colorFromHsl(hue, s, l));
    }

    return result;
  },
};
