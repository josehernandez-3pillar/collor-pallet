import { describe, it, expect } from 'vitest';
import { Color } from '../color';
import { PaletteSize } from '../palette-size';
import {
  complementaryStrategy,
  COMPLEMENTARY_HUE_OFFSET,
} from './complementary';

describe('complementaryStrategy', () => {
  it("has id 'complementary'", () => {
    // Arrange / Act / Assert
    expect(complementaryStrategy.id).toBe('complementary');
  });

  it('documents complementary hue offset constant as 180°', () => {
    // Arrange / Act / Assert
    expect(COMPLEMENTARY_HUE_OFFSET).toBe(180);
  });

  it.each([2, 3, 4, 5] as const)(
    'returns %i colors with base first',
    (n) => {
      // Arrange
      const base = Color.fromHex('#336699');
      const size = PaletteSize.from(n);

      // Act
      const result = complementaryStrategy.generate(base, size);

      // Assert
      expect(result).toHaveLength(n);
      expect(result[0].toHex()).toBe(base.toHex());
      expect(result[0].equals(base)).toBe(true);
    },
  );

  it('places complementary (base hue + 180°) as last swatch for size 2', () => {
    // Arrange — COMPLEMENTARY_HUE_OFFSET = 180
    const base = Color.fromHex('#336699');
    const size = PaletteSize.from(2);
    const baseH = base.toHsl().h;

    // Act
    const result = complementaryStrategy.generate(base, size);
    const complementH = result[1].toHsl().h;
    const delta = ((complementH - baseH) % 360 + 360) % 360;

    // Assert
    expect(result).toHaveLength(2);
    expect(delta).toBeCloseTo(COMPLEMENTARY_HUE_OFFSET, 0);
  });

  it('ends at complementary hue (+180°) for every size 2..5', () => {
    // Arrange
    const base = Color.fromHex('#CC5533');
    const baseH = base.toHsl().h;

    for (const n of [2, 3, 4, 5] as const) {
      // Act
      const result = complementaryStrategy.generate(base, PaletteSize.from(n));
      const lastH = result[result.length - 1].toHsl().h;
      const delta = ((lastH - baseH) % 360 + 360) % 360;

      // Assert
      expect(result).toHaveLength(n);
      expect(delta).toBeCloseTo(COMPLEMENTARY_HUE_OFFSET, 0);
    }
  });

  it('is idempotent: same inputs produce the same hex sequence', () => {
    // Arrange
    const base = Color.fromHex('#336699');
    const size = PaletteSize.from(4);

    // Act
    const first = complementaryStrategy.generate(base, size).map((c) => c.toHex());
    const second = complementaryStrategy.generate(base, size).map((c) => c.toHex());

    // Assert
    expect(second).toEqual(first);
  });

  it('returns length N for near-gray base', () => {
    // Arrange
    const base = Color.fromHex('#808080');
    const size = PaletteSize.from(5);

    // Act
    const result = complementaryStrategy.generate(base, size);

    // Assert
    expect(result).toHaveLength(5);
    expect(result[0].toHex()).toBe('#808080');
  });
});
