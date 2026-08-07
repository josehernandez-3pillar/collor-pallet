import { describe, it, expect } from 'vitest';
import { Color, DomainError } from '../color';
import { PaletteSize } from '../palette-size';
import {
  generateHarmony,
  complementaryStrategy,
  analogousStrategy,
  triadicStrategy,
} from './index';

const MODES = ['complementary', 'analogous', 'triadic'] as const;
const SIZES = [2, 3, 4, 5] as const;

describe('harmony registry', () => {
  it('registers complementary, analogous, and triadic strategies by id', () => {
    // Arrange / Assert
    expect(complementaryStrategy.id).toBe('complementary');
    expect(analogousStrategy.id).toBe('analogous');
    expect(triadicStrategy.id).toBe('triadic');
  });

  it("rejects unknown mode 'nope' with DomainError", () => {
    // Arrange
    const base = Color.fromHex('#336699');
    const size = PaletteSize.from(3);
    const mode = 'nope' as 'analogous';

    // Act / Assert
    expect(() => generateHarmony(mode, base, size)).toThrow(DomainError);
    expect(() => generateHarmony(mode, base, size)).toThrow(
      /Unknown harmony mode: nope/,
    );
  });
});

describe.each(MODES)('%s via generateHarmony', (mode) => {
  it.each(SIZES)('returns %i colors with base first', (n) => {
    // Arrange
    const base = Color.fromHex('#336699');

    // Act
    const result = generateHarmony(mode, base, PaletteSize.from(n));

    // Assert
    expect(result).toHaveLength(n);
    expect(result[0].toHex()).toBe(base.toHex());
  });

  it('is idempotent: same inputs produce the same hex sequence', () => {
    // Arrange
    const base = Color.fromHex('#336699');
    const size = PaletteSize.from(4);

    // Act
    const first = generateHarmony(mode, base, size);
    const second = generateHarmony(mode, base, size);

    // Assert
    expect(first.map((c) => c.toHex())).toEqual(second.map((c) => c.toHex()));
  });

  it.each(SIZES)(
    'near-gray base still returns length %i with base first',
    (n) => {
      // Arrange
      const base = Color.fromHex('#808080');

      // Act
      const result = generateHarmony(mode, base, PaletteSize.from(n));

      // Assert
      expect(result).toHaveLength(n);
      expect(result[0].toHex()).toBe('#808080');
    },
  );
});
