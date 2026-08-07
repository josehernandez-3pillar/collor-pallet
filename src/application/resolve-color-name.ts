import { Color } from '../domain/color';
import { nearestName } from '../domain/naming/nearest-name';

/**
 * Application use case: hex string → nearest CSS/common color name.
 * Thin composition of Color.fromHex + nearestName (domain).
 */
export function resolveColorName(hex: string): string {
  return nearestName(Color.fromHex(hex));
}
