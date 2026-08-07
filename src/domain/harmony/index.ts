/**
 * Harmony strategy registry — generateHarmony delegates by mode id (no caller if/else).
 * Pure TypeScript — no React/DOM imports.
 */

import { DomainError, type Color } from '../color';
import type { PaletteSize } from '../palette-size';
import { complementaryStrategy } from './complementary';
import { analogousStrategy } from './analogous';
import { triadicStrategy } from './triadic';
import type { HarmonyMode, HarmonyStrategy } from './types';

export type { HarmonyMode, HarmonyStrategy } from './types';
export { complementaryStrategy } from './complementary';
export { analogousStrategy } from './analogous';
export { triadicStrategy } from './triadic';

const strategies: Record<HarmonyMode, HarmonyStrategy> = {
  complementary: complementaryStrategy,
  analogous: analogousStrategy,
  triadic: triadicStrategy,
};

/**
 * Resolve a registered harmony strategy and generate a palette of size.value colors.
 * Unknown modes throw DomainError (runtime guard for invalid casts / future string inputs).
 */
export function generateHarmony(
  mode: HarmonyMode,
  base: Color,
  size: PaletteSize,
): Color[] {
  const strategy = (strategies as Record<string, HarmonyStrategy | undefined>)[
    mode
  ];
  if (!strategy) {
    throw new DomainError(`Unknown harmony mode: ${mode}`);
  }
  return strategy.generate(base, size);
}
