import { DomainError } from './color';

export type PaletteSizeValue = 2 | 3 | 4 | 5;

/**
 * PaletteSize value object — constrains palette length to 2 | 3 | 4 | 5.
 * Pure TypeScript — no React/DOM imports.
 */
export class PaletteSize {
  private constructor(readonly value: PaletteSizeValue) {}

  static from(n: number): PaletteSize {
    if (n !== 2 && n !== 3 && n !== 4 && n !== 5) {
      throw new DomainError(`Invalid palette size: ${n}`);
    }
    return new PaletteSize(n);
  }
}
