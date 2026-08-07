/**
 * Triadic harmony strategy.
 * Hue rule: anchors at base + TRIADIC_HUE_STEP_DEG (120°) and +240°;
 * for N≠3 fill extras by lightness steps on those anchors (documented below).
 * Pure domain — no React/DOM.
 *
 * HarmonyStrategy contract (integrator owns ./types):
 *   { readonly id: HarmonyMode; generate(base, size): Color[] }
 *
 * Size fill algorithm:
 *   N=2 → [base, +120°]
 *   N=3 → [base, +120°, +240°]
 *   N=4 → triad + darkened (+120°) by TRIADIC_LIGHTNESS_STEP
 *   N=5 → triad + darkened (+120°) + lightened (+240°)
 */

import { Color, hslToRgb } from '../color';
import type { PaletteSize } from '../palette-size';

/** Degrees between classic triadic anchors on the color wheel. */
export const TRIADIC_HUE_STEP_DEG = 120;

/** Lightness delta used when filling slots beyond the three hue anchors. */
export const TRIADIC_LIGHTNESS_STEP = 0.12;

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function colorFromHsl(h: number, s: number, l: number): Color {
  const { r, g, b } = hslToRgb(h, s, l);
  const toByte = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();
  return Color.fromHex(`#${toByte(r)}${toByte(g)}${toByte(b)}`);
}

function hueAt(baseHue: number, offsetDeg: number): number {
  return (((baseHue + offsetDeg) % 360) + 360) % 360;
}

/**
 * HarmonyStrategy contract (integrator owns types.ts):
 * { readonly id: 'triadic'; generate(base, size): Color[] }
 */
export const triadicStrategy = {
  id: 'triadic' as const,

  generate(base: Color, size: PaletteSize): Color[] {
    const n = size.value;
    const { h, s, l } = base.toHsl();
    const result: Color[] = [base];

    // Place remaining classic triadic anchors (up to two: +120°, +240°).
    if (n >= 2) {
      result.push(colorFromHsl(hueAt(h, TRIADIC_HUE_STEP_DEG), s, l));
    }
    if (n >= 3) {
      result.push(colorFromHsl(hueAt(h, 2 * TRIADIC_HUE_STEP_DEG), s, l));
    }

    // N>3: distribute extras by lightness on the non-base anchors.
    if (n >= 4) {
      result.push(
        colorFromHsl(
          hueAt(h, TRIADIC_HUE_STEP_DEG),
          s,
          clamp01(l - TRIADIC_LIGHTNESS_STEP),
        ),
      );
    }
    if (n >= 5) {
      result.push(
        colorFromHsl(
          hueAt(h, 2 * TRIADIC_HUE_STEP_DEG),
          s,
          clamp01(l + TRIADIC_LIGHTNESS_STEP),
        ),
      );
    }

    return result;
  },
};
