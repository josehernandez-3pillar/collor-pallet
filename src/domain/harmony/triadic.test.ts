import { describe, it, expect } from 'vitest';
import { Color } from '../color';
import { PaletteSize } from '../palette-size';
import {
  TRIADIC_HUE_STEP_DEG,
  TRIADIC_LIGHTNESS_STEP,
  triadicStrategy,
} from './triadic';

/** Shortest circular distance between two hues in degrees. */
function hueDistance(a: number, b: number): number {
  let d = Math.abs(a - b) % 360;
  if (d > 180) d = 360 - d;
  return d;
}

describe('triadicStrategy', () => {
  it("has id 'triadic'", () => {
    // Arrange / Act / Assert
    expect(triadicStrategy.id).toBe('triadic');
  });

  it('documents triadic hue step constant as 120°', () => {
    // Arrange / Act / Assert
    expect(TRIADIC_HUE_STEP_DEG).toBe(120);
  });

  it.each([2, 3, 4, 5] as const)(
    'returns exactly %i colors with base first',
    (n) => {
      // Arrange
      const base = Color.fromHex('#336699');
      const size = PaletteSize.from(n);

      // Act
      const result = triadicStrategy.generate(base, size);

      // Assert
      expect(result).toHaveLength(n);
      expect(result[0].toHex()).toBe(base.toHex());
      expect(result[0].equals(base)).toBe(true);
    },
  );

  it('is idempotent: same inputs produce the same hex sequence', () => {
    // Arrange
    const base = Color.fromHex('#336699');
    const size = PaletteSize.from(5);

    // Act
    const first = triadicStrategy.generate(base, size).map((c) => c.toHex());
    const second = triadicStrategy.generate(base, size).map((c) => c.toHex());

    // Assert
    expect(second).toEqual(first);
  });

  it('returns length N for near-gray base', () => {
    // Arrange
    const base = Color.fromHex('#808080');
    const size = PaletteSize.from(4);

    // Act
    const result = triadicStrategy.generate(base, size);

    // Assert
    expect(result).toHaveLength(4);
    expect(result[0].toHex()).toBe('#808080');
  });

  it('spaces anchors at +120° and +240° for size 3', () => {
    // Arrange — pure red: hue ≈ 0°
    const base = Color.fromHex('#FF0000');
    const size = PaletteSize.from(3);
    const { h: baseHue } = base.toHsl();

    // Act
    const result = triadicStrategy.generate(base, size);

    // Assert — classic triad: 0°, +120°, +240°
    expect(result).toHaveLength(3);
    expect(result[0].toHex()).toBe('#FF0000');
    expect(
      hueDistance(result[1].toHsl().h, (baseHue + TRIADIC_HUE_STEP_DEG) % 360),
    ).toBeLessThan(1);
    expect(
      hueDistance(
        result[2].toHsl().h,
        (baseHue + 2 * TRIADIC_HUE_STEP_DEG) % 360,
      ),
    ).toBeLessThan(1);
  });

  it('includes +120° partner for size 2', () => {
    // Arrange
    const base = Color.fromHex('#FF0000');
    const { h: baseHue } = base.toHsl();

    // Act
    const result = triadicStrategy.generate(base, PaletteSize.from(2));

    // Assert
    expect(result).toHaveLength(2);
    expect(result[0].toHex()).toBe('#FF0000');
    expect(
      hueDistance(result[1].toHsl().h, (baseHue + TRIADIC_HUE_STEP_DEG) % 360),
    ).toBeLessThan(1);
  });

  it('fills N>3 via lightness steps on triadic anchors', () => {
    // Arrange — mid lightness so ±TRIADIC_LIGHTNESS_STEP stays in [0,1]
    const base = Color.fromHex('#CC5533');
    const { h: baseHue, l: baseL } = base.toHsl();

    // Act
    const result = triadicStrategy.generate(base, PaletteSize.from(5));

    // Assert — [base, +120, +240, darken(+120), lighten(+240)]
    expect(result).toHaveLength(5);
    expect(result[0].toHex()).toBe(base.toHex());
    expect(
      hueDistance(result[3].toHsl().h, (baseHue + TRIADIC_HUE_STEP_DEG) % 360),
    ).toBeLessThan(1);
    expect(result[3].toHsl().l).toBeCloseTo(
      Math.max(0, baseL - TRIADIC_LIGHTNESS_STEP),
      2,
    );
    expect(
      hueDistance(
        result[4].toHsl().h,
        (baseHue + 2 * TRIADIC_HUE_STEP_DEG) % 360,
      ),
    ).toBeLessThan(1);
    expect(result[4].toHsl().l).toBeCloseTo(
      Math.min(1, baseL + TRIADIC_LIGHTNESS_STEP),
      2,
    );
  });
});
