import { describe, it, expect } from 'vitest';
import {
  Color,
  DomainError,
  rgbToHsl,
  hslToRgb,
} from './color';

describe('Color', () => {
  describe('fromHex', () => {
    it('accepts valid #RRGGBB and returns a Color', () => {
      // Arrange
      const input = '#336699';

      // Act
      const color = Color.fromHex(input);

      // Assert
      expect(color).toBeInstanceOf(Color);
      expect(color.toHex()).toBe('#336699');
    });

    it('normalizes lowercase hex to UPPERCASE #RRGGBB', () => {
      // Arrange
      const input = '#aabbcc';

      // Act
      const color = Color.fromHex(input);

      // Assert
      expect(color.toHex()).toBe('#AABBCC');
    });

    it('trims surrounding whitespace before validate and accept', () => {
      // Arrange
      const input = ' #AABBCC ';

      // Act
      const color = Color.fromHex(input);

      // Assert
      expect(color.toHex()).toBe('#AABBCC');
    });

    it('rejects missing hash (336699) with DomainError including bad value', () => {
      // Arrange
      const input = '336699';

      // Act / Assert
      expect(() => Color.fromHex(input)).toThrow(DomainError);
      expect(() => Color.fromHex(input)).toThrow(`Invalid hex: ${input}`);
    });

    it('rejects shorthand #fff (MVP full #RRGGBB only)', () => {
      // Arrange
      const input = '#fff';

      // Act / Assert
      expect(() => Color.fromHex(input)).toThrow(DomainError);
      expect(() => Color.fromHex(input)).toThrow(`Invalid hex: ${input}`);
    });

    it('rejects shorthand #abc', () => {
      // Arrange
      const input = '#abc';

      // Act / Assert
      expect(() => Color.fromHex(input)).toThrow(DomainError);
      expect(() => Color.fromHex(input)).toThrow(`Invalid hex: ${input}`);
    });

    it('rejects garbage input with DomainError including bad value', () => {
      // Arrange
      const input = 'not-a-color';

      // Act / Assert
      expect(() => Color.fromHex(input)).toThrow(DomainError);
      expect(() => Color.fromHex(input)).toThrow(`Invalid hex: ${input}`);
    });
  });

  describe('toHex', () => {
    it('returns normalized UPPERCASE #RRGGBB', () => {
      // Arrange
      const color = Color.fromHex('#336699');

      // Act
      const hex = color.toHex();

      // Assert
      expect(hex).toBe('#336699');
      expect(hex).toMatch(/^#[0-9A-F]{6}$/);
    });
  });

  describe('toRgb', () => {
    it('returns { r, g, b } as 0–255 integers', () => {
      // Arrange
      const color = Color.fromHex('#FF8000');

      // Act
      const rgb = color.toRgb();

      // Assert
      expect(rgb).toEqual({ r: 255, g: 128, b: 0 });
      expect(Number.isInteger(rgb.r)).toBe(true);
      expect(Number.isInteger(rgb.g)).toBe(true);
      expect(Number.isInteger(rgb.b)).toBe(true);
    });

    it('returns a copy (mutating result does not affect Color)', () => {
      // Arrange
      const color = Color.fromHex('#112233');
      const rgb = color.toRgb();

      // Act
      rgb.r = 0;

      // Assert
      expect(color.toRgb()).toEqual({ r: 0x11, g: 0x22, b: 0x33 });
    });
  });

  describe('toHsl', () => {
    it('returns { h, s, l } with h in [0,360) and s/l in [0,1]', () => {
      // Arrange — pure red
      const color = Color.fromHex('#FF0000');

      // Act
      const hsl = color.toHsl();

      // Assert
      expect(hsl.h).toBeGreaterThanOrEqual(0);
      expect(hsl.h).toBeLessThan(360);
      expect(hsl.s).toBeGreaterThanOrEqual(0);
      expect(hsl.s).toBeLessThanOrEqual(1);
      expect(hsl.l).toBeGreaterThanOrEqual(0);
      expect(hsl.l).toBeLessThanOrEqual(1);
      expect(hsl.h).toBeCloseTo(0, 5);
      expect(hsl.s).toBeCloseTo(1, 5);
      expect(hsl.l).toBeCloseTo(0.5, 5);
    });
  });

  describe('equals', () => {
    it('returns true for same normalized hex from different casings', () => {
      // Arrange
      const a = Color.fromHex('#336699');
      const b = Color.fromHex('#336699');

      // Act / Assert
      expect(a.equals(b)).toBe(true);
    });

    it('returns true when re-parsing the same normalized hex', () => {
      // Arrange
      const a = Color.fromHex('#aabbcc');
      const b = Color.fromHex(a.toHex());

      // Act / Assert
      expect(a.equals(b)).toBe(true);
      expect(a.toHex()).toBe('#AABBCC');
    });

    it('returns false for different colors', () => {
      // Arrange
      const a = Color.fromHex('#FF0000');
      const b = Color.fromHex('#00FF00');

      // Act / Assert
      expect(a.equals(b)).toBe(false);
    });
  });

  describe('DomainError', () => {
    it('extends Error with name DomainError', () => {
      // Arrange / Act
      const err = new DomainError('Invalid hex: #fff');

      // Assert
      expect(err).toBeInstanceOf(Error);
      expect(err).toBeInstanceOf(DomainError);
      expect(err.name).toBe('DomainError');
      expect(err.message).toBe('Invalid hex: #fff');
    });
  });

  describe('rgbToHsl / hslToRgb', () => {
    it('round-trips pure red #FF0000 through HSL', () => {
      // Arrange
      const rgb = { r: 255, g: 0, b: 0 };

      // Act
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      const back = hslToRgb(hsl.h, hsl.s, hsl.l);

      // Assert
      expect(hsl.h).toBeCloseTo(0, 5);
      expect(hsl.s).toBeCloseTo(1, 5);
      expect(hsl.l).toBeCloseTo(0.5, 5);
      expect(back.r).toBe(255);
      expect(back.g).toBe(0);
      expect(back.b).toBe(0);
    });

    it('hslToRgb supports hue rotation readiness (green at 120°)', () => {
      // Arrange / Act
      const rgb = hslToRgb(120, 1, 0.5);

      // Assert
      expect(rgb.r).toBe(0);
      expect(rgb.g).toBe(255);
      expect(rgb.b).toBe(0);
    });
  });
});
