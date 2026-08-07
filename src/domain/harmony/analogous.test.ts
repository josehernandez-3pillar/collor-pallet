import { describe, it, expect } from 'vitest';
import { Color } from '../color';
import { PaletteSize } from '../palette-size';
import { ANALOGOUS_HUE_STEP_DEG, analogousStrategy } from './analogous';

/** Shortest circular distance between two hues in degrees. */
function hueDistance(a: number, b: number): number {
  let d = Math.abs(a - b) % 360;
  if (d > 180) d = 360 - d;
  return d;
}

describe('analogousStrategy', () => {
  it('has id analogous', () => {
    // Arrange / Act / Assert
    expect(analogousStrategy.id).toBe('analogous');
  });

  it.each([2, 3, 4, 5] as const)(
    'returns exactly %i colors with base first',
    (n) => {
      // Arrange
      const base = Color.fromHex('#336699');
      const size = PaletteSize.from(n);

      // Act
      const result = analogousStrategy.generate(base, size);

      // Assert
      expect(result).toHaveLength(n);
      expect(result[0].toHex()).toBe(base.toHex());
    },
  );

  it('is idempotent for identical inputs', () => {
    // Arrange
    const base = Color.fromHex('#336699');
    const size = PaletteSize.from(5);

    // Act
    const first = analogousStrategy.generate(base, size).map((c) => c.toHex());
    const second = analogousStrategy.generate(base, size).map((c) => c.toHex());

    // Assert
    expect(second).toEqual(first);
  });

  it('returns length N for near-gray base', () => {
    // Arrange
    const base = Color.fromHex('#808080');
    const size = PaletteSize.from(4);

    // Act
    const result = analogousStrategy.generate(base, size);

    // Assert
    expect(result).toHaveLength(4);
    expect(result[0].toHex()).toBe('#808080');
  });

  it(`spaces neighbors by ±${ANALOGOUS_HUE_STEP_DEG}° hue steps (size 5)`, () => {
    // Arrange — pure red: hue 0°
    const base = Color.fromHex('#FF0000');
    const size = PaletteSize.from(5);
    const { h: baseHue } = base.toHsl();

    // Act
    const result = analogousStrategy.generate(base, size);

    // Assert — offsets: 0, −30, +30, −60, +60
    const expectedOffsets = [0, -30, 30, -60, 60];
    expect(result).toHaveLength(5);
    expect(result[0].toHex()).toBe('#FF0000');
    for (let i = 1; i < expectedOffsets.length; i++) {
      const expectedHue = (((baseHue + expectedOffsets[i]) % 360) + 360) % 360;
      expect(hueDistance(result[i].toHsl().h, expectedHue)).toBeLessThan(1);
    }
  });

  it('uses documented ANALOGOUS_HUE_STEP_DEG of 30', () => {
    // Arrange / Act / Assert
    expect(ANALOGOUS_HUE_STEP_DEG).toBe(30);
  });
});
