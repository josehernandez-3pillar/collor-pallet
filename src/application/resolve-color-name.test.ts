import { describe, it, expect } from 'vitest';
import { DomainError } from '../domain/color';
import { resolveColorName } from './resolve-color-name';

describe('resolveColorName', () => {
  it('names pure red', () => {
    // Arrange
    const hex = '#FF0000';

    // Act
    const name = resolveColorName(hex);

    // Assert
    expect(name.toLowerCase()).toBe('red');
  });

  it('names white', () => {
    // Arrange
    const hex = '#FFFFFF';

    // Act
    const name = resolveColorName(hex);

    // Assert
    expect(name.toLowerCase()).toBe('white');
  });

  it('names black', () => {
    // Arrange
    const hex = '#000000';

    // Act
    const name = resolveColorName(hex);

    // Assert
    expect(name.toLowerCase()).toBe('black');
  });

  it('always returns non-empty for valid hex', () => {
    // Arrange
    const hex = '#123456';

    // Act
    const name = resolveColorName(hex);

    // Assert
    expect(name.length).toBeGreaterThan(0);
  });

  it('is idempotent for the same hex', () => {
    // Arrange
    const hex = '#AABBCC';

    // Act
    const first = resolveColorName(hex);
    const second = resolveColorName(hex);

    // Assert
    expect(first).toBe(second);
  });

  it('rejects invalid hex with DomainError', () => {
    // Arrange
    const hex = 'not-a-color';

    // Act / Assert
    expect(() => resolveColorName(hex)).toThrow(DomainError);
  });

  it('returns non-empty names for random valid hex samples', () => {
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
      expect(resolveColorName(hex).length).toBeGreaterThan(0);
    }
  });
});
