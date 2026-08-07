/**
 * Analogous harmony strategy — neighbors within a small hue arc of the base.
 * Constant: ANALOGOUS_HUE_STEP_DEG = 30 (base ± 30° × k to fill N).
 * Pure TypeScript — no React/DOM imports.
 */

import { Color, hslToRgb } from '../color';
import type { PaletteSize } from '../palette-size';

/** Hue step (degrees) between analogous neighbors. Documented SC-3 / architecture. */
export const ANALOGOUS_HUE_STEP_DEG = 30;

/**
 * Offsets from base hue for size N (index 0 always 0 = base).
 * Pattern: 0, −step, +step, −2·step, +2·step, …
 */
function analogousHueOffsets(n: number): number[] {
  const offsets: number[] = [0];
  let k = 1;
  while (offsets.length < n) {
    offsets.push(-k * ANALOGOUS_HUE_STEP_DEG);
    if (offsets.length < n) {
      offsets.push(k * ANALOGOUS_HUE_STEP_DEG);
    }
    k += 1;
  }
  return offsets;
}

function colorAtHue(base: Color, hueOffsetDeg: number): Color {
  if (hueOffsetDeg === 0) {
    return base;
  }
  const { h, s, l } = base.toHsl();
  const hue = (((h + hueOffsetDeg) % 360) + 360) % 360;
  const { r, g, b } = hslToRgb(hue, s, l);
  const hex =
    '#' +
    [r, g, b]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  return Color.fromHex(hex);
}

/**
 * HarmonyStrategy contract (integrator owns types.ts):
 * { readonly id: 'analogous'; generate(base, size): Color[] }
 */
export const analogousStrategy = {
  id: 'analogous' as const,
  generate(base: Color, size: PaletteSize): Color[] {
    const offsets = analogousHueOffsets(size.value);
    return offsets.map((offset) => colorAtHue(base, offset));
  },
};
