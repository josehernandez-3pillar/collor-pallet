/**
 * Domain Color value object.
 * Hex is always stored/returned as UPPERCASE `#RRGGBB`.
 * HSL ranges: h in [0, 360), s/l in [0, 1].
 * Pure TypeScript — no React/DOM imports.
 */

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export type Rgb = { r: number; g: number; b: number };
export type Hsl = { h: number; s: number; l: number };

const HEX_RRGGBB = /^#[0-9A-Fa-f]{6}$/;

export function rgbToHsl(r: number, g: number, b: number): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h: number;
  switch (max) {
    case rn:
      h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
      break;
    case gn:
      h = ((bn - rn) / d + 2) / 6;
      break;
    default:
      h = ((rn - gn) / d + 4) / 6;
      break;
  }

  return { h: h * 360, s, l };
}

function hue2rgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }

  const hn = ((h % 360) + 360) % 360 / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export class Color {
  private constructor(
    private readonly hex: string,
    private readonly rgb: Rgb,
  ) {}

  static fromHex(input: string): Color {
    const trimmed = input.trim();
    if (!HEX_RRGGBB.test(trimmed)) {
      throw new DomainError(`Invalid hex: ${input}`);
    }
    const hex = trimmed.toUpperCase();
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return new Color(hex, { r, g, b });
  }

  toHex(): string {
    return this.hex;
  }

  toRgb(): Rgb {
    return { r: this.rgb.r, g: this.rgb.g, b: this.rgb.b };
  }

  toHsl(): Hsl {
    return rgbToHsl(this.rgb.r, this.rgb.g, this.rgb.b);
  }

  equals(other: Color): boolean {
    return this.hex === other.hex;
  }
}
