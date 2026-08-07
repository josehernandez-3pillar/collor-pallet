/**
 * GeneratePalette use case — application facade over domain Color, PaletteSize, and harmony.
 * Validates inputs via value objects, then delegates to generateHarmony (registry only; no mode if/else).
 * Pure TypeScript — no React/DOM imports.
 */

import { Color } from '../domain/color';
import { PaletteSize } from '../domain/palette-size';
import { generateHarmony, type HarmonyMode } from '../domain/harmony';

/**
 * Generate a harmony palette from a base hex, mode, and size.
 * Propagates DomainError / VO throws — does not catch or swallow.
 */
export function generatePalette(
  baseHex: string,
  mode: HarmonyMode,
  sizeValue: number,
): Color[] {
  const base = Color.fromHex(baseHex);
  const size = PaletteSize.from(sizeValue);
  return generateHarmony(mode, base, size);
}
