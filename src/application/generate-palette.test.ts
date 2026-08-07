import { describe, it, expect } from 'vitest';
import { DomainError } from '../domain/color';
import { generatePalette } from './generate-palette';

const MODES = ['complementary', 'analogous', 'triadic'] as const;
const SIZES = [2, 3, 4, 5] as const;

describe('generatePalette', () => {
  describe.each(MODES)('%s', (mode) => {
    it.each(SIZES)('returns %i colors with base first', (n) => {
      // Arrange
      const baseHex = '#336699';

      // Act
      const result = generatePalette(baseHex, mode, n);

      // Assert
      expect(result).toHaveLength(n);
      expect(result[0].toHex()).toBe('#336699');
    });
  });

  it('returns 5 Colors with base first for analogous + size 5', () => {
    // Arrange
    const baseHex = '#336699';

    // Act
    const result = generatePalette(baseHex, 'analogous', 5);

    // Assert
    expect(result).toHaveLength(5);
    expect(result[0].toHex()).toBe('#336699');
  });

  it('is idempotent: same inputs produce the same hex sequence', () => {
    // Arrange
    const baseHex = '#336699';
    const mode = 'triadic' as const;
    const size = 4;

    // Act
    const first = generatePalette(baseHex, mode, size);
    const second = generatePalette(baseHex, mode, size);

    // Assert
    expect(first.map((c) => c.toHex())).toEqual(second.map((c) => c.toHex()));
  });

  it("rejects unknown mode 'nope' with DomainError", () => {
    // Arrange
    const baseHex = '#336699';
    const mode = 'nope' as 'analogous';

    // Act / Assert
    expect(() => generatePalette(baseHex, mode, 3)).toThrow(DomainError);
    expect(() => generatePalette(baseHex, mode, 3)).toThrow(
      /Unknown harmony mode: nope/,
    );
  });

  it('rejects invalid hex via Color.fromHex', () => {
    // Arrange
    const badHex = '336699';

    // Act / Assert
    expect(() => generatePalette(badHex, 'complementary', 3)).toThrow(
      DomainError,
    );
    expect(() => generatePalette(badHex, 'complementary', 3)).toThrow(
      /Invalid hex: 336699/,
    );
  });

  it('rejects invalid size via PaletteSize.from', () => {
    // Arrange
    const badSize = 1;

    // Act / Assert
    expect(() => generatePalette('#336699', 'analogous', badSize)).toThrow(
      DomainError,
    );
    expect(() => generatePalette('#336699', 'analogous', badSize)).toThrow(
      /Invalid palette size: 1/,
    );
  });

  it('propagates DomainError without swallowing', () => {
    // Arrange / Act / Assert
    expect(() =>
      generatePalette('#AABBCC', 'nope' as 'complementary', 2),
    ).toThrow(DomainError);
  });
});
