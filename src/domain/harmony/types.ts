/**
 * Harmony strategy contracts — mode ids + Strategy interface (01-patterns §3.1).
 * Pure TypeScript — no React/DOM imports.
 */

import type { Color } from '../color';
import type { PaletteSize } from '../palette-size';

export type HarmonyMode = 'complementary' | 'analogous' | 'triadic';

export interface HarmonyStrategy {
  readonly id: HarmonyMode;
  generate(base: Color, size: PaletteSize): Color[];
}
