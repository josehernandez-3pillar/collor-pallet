import { Color } from '../color';
import { CSS_NAMED_COLORS } from './css-named-colors';

/**
 * Nearest CSS named-color via squared Euclidean RGB distance:
 * d = (dr)² + (dg)² + (db)² over catalog entries.
 * Catalog must be non-empty in MVP — do not ship an empty-catalog happy path.
 */
export function nearestName(color: Color): string {
  const { r, g, b } = color.toRgb();
  let best = CSS_NAMED_COLORS[0];
  let bestDist = Infinity;

  for (const entry of CSS_NAMED_COLORS) {
    const rgb = Color.fromHex(entry.hex).toRgb();
    const d =
      (rgb.r - r) ** 2 + (rgb.g - g) ** 2 + (rgb.b - b) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = entry;
    }
  }

  return best.name;
}
