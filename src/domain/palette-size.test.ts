import { describe, it, expect } from 'vitest';
import { DomainError } from './color';
import { PaletteSize } from './palette-size';

describe('PaletteSize', () => {
  it('accepts 2 and exposes .value', () => {
    // Arrange
    const n = 2;

    // Act
    const size = PaletteSize.from(n);

    // Assert
    expect(size.value).toBe(2);
  });

  it('accepts 3 and exposes .value', () => {
    // Arrange
    const n = 3;

    // Act
    const size = PaletteSize.from(n);

    // Assert
    expect(size.value).toBe(3);
  });

  it('accepts 4 and exposes .value', () => {
    // Arrange
    const n = 4;

    // Act
    const size = PaletteSize.from(n);

    // Assert
    expect(size.value).toBe(4);
  });

  it('accepts 5 and exposes .value', () => {
    // Arrange
    const n = 5;

    // Act
    const size = PaletteSize.from(n);

    // Assert
    expect(size.value).toBe(5);
  });

  it('rejects 1 with DomainError including bad value', () => {
    // Arrange
    const n = 1;

    // Act & Assert
    expect(() => PaletteSize.from(n)).toThrow(DomainError);
    expect(() => PaletteSize.from(n)).toThrow('Invalid palette size: 1');
  });

  it('rejects 6 with DomainError including bad value', () => {
    // Arrange
    const n = 6;

    // Act & Assert
    expect(() => PaletteSize.from(n)).toThrow(DomainError);
    expect(() => PaletteSize.from(n)).toThrow('Invalid palette size: 6');
  });

  it('rejects 0 with DomainError including bad value', () => {
    // Arrange
    const n = 0;

    // Act & Assert
    expect(() => PaletteSize.from(n)).toThrow(DomainError);
    expect(() => PaletteSize.from(n)).toThrow('Invalid palette size: 0');
  });

  it('rejects negatives with DomainError including bad value', () => {
    // Arrange
    const n = -1;

    // Act & Assert
    expect(() => PaletteSize.from(n)).toThrow(DomainError);
    expect(() => PaletteSize.from(n)).toThrow('Invalid palette size: -1');
  });

  it('rejects floats with DomainError including bad value', () => {
    // Arrange
    const n = 3.2;

    // Act & Assert
    expect(() => PaletteSize.from(n)).toThrow(DomainError);
    expect(() => PaletteSize.from(n)).toThrow('Invalid palette size: 3.2');
  });
});
