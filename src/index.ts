/**
 * Public package exports — React component + optional pure helpers/types.
 * Host apps should import only from this entry (no deep experimental paths).
 */

export { ColorPalette } from './ui/ColorPalette';
export type { ColorPaletteProps, SwatchDto } from './ui/ColorPalette';

/**
 * Generate a harmony palette from a base hex, mode, and size.
 */
export { generatePalette } from './application/generate-palette';

/**
 * Resolve the nearest CSS/common color name for a hex string.
 */
export { resolveColorName } from './application/resolve-color-name';

export type { HarmonyMode } from './domain/harmony';
