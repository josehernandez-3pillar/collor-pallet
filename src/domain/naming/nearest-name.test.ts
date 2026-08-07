import { describe, it, expect } from 'vitest';
import { Color } from '../color';
import { CSS_NAMED_COLORS } from './css-named-colors';
import { nearestName } from './nearest-name';

describe('CSS_NAMED_COLORS', () => {
  it('is a non-empty catalog', () => {
    // Arrange / Act / Assert
    expect(CSS_NAMED_COLORS.length).toBeGreaterThan(0);
  });

  it('stores hex as UPPERCASE #RRGGBB', () => {
    // Arrange / Act / Assert
    for (const entry of CSS_NAMED_COLORS) {
      expect(entry.hex).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  it('includes common keywords red, white, black, blue, green', () => {
    // Arrange
    const names = new Set(CSS_NAMED_COLORS.map((e) => e.name.toLowerCase()));

    // Assert
    expect(names.has('red')).toBe(true);
    expect(names.has('white')).toBe(true);
    expect(names.has('black')).toBe(true);
    expect(names.has('blue')).toBe(true);
    expect(names.has('green')).toBe(true);
  });
});

describe('nearestName', () => {
  it('returns red for exact #FF0000', () => {
    // Arrange
    const color = Color.fromHex('#FF0000');

    // Act
    const name = nearestName(color);

    // Assert
    expect(name.toLowerCase()).toBe('red');
  });

  it('returns white for exact #FFFFFF', () => {
    // Arrange
    const color = Color.fromHex('#FFFFFF');

    // Act
    const name = nearestName(color);

    // Assert
    expect(name.toLowerCase()).toBe('white');
  });

  it('returns black for exact #000000', () => {
    // Arrange
    const color = Color.fromHex('#000000');

    // Act
    const name = nearestName(color);

    // Assert
    expect(name.toLowerCase()).toBe('black');
  });

  it('returns non-empty for a mid hex with no exact catalog match', () => {
    // Arrange
    const color = Color.fromHex('#123456');

    // Act
    const name = nearestName(color);

    // Assert
    expect(name.length).toBeGreaterThan(0);
  });

  it('never returns blank for random valid Colors', () => {
    // Arrange
    const samples = [
      '#ABCDEF',
      '#010203',
      '#7F7F7F',
      '#00FF80',
      '#804000',
      '#C0C0FF',
      '#FF00AA',
      '#112233',
      '#445566',
      '#778899',
      '#AABBCC',
      '#DDEEFF',
      '#F0A0B0',
      '#0A5C3E',
      '#9B59B6',
      '#E74C3C',
      '#1ABC9C',
      '#34495E',
      '#F39C12',
      '#27AE60',
    ];

    // Act / Assert
    for (const hex of samples) {
      const name = nearestName(Color.fromHex(hex));
      expect(name.length).toBeGreaterThan(0);
    }
  });
});
