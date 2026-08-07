import { render, cleanup, within } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { Color } from '../domain/color';
import { PalettePreview } from './PalettePreview';

afterEach(() => {
  cleanup();
});

function colorsFromHexes(hexes: string[]): Color[] {
  return hexes.map((hex) => Color.fromHex(hex));
}

describe('PalettePreview', () => {
  it.each([
    { size: 2 as const, hexes: ['#FF0000', '#00FF00'] },
    { size: 3 as const, hexes: ['#FF0000', '#00FF00', '#0000FF'] },
    {
      size: 4 as const,
      hexes: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00'],
    },
    {
      size: 5 as const,
      hexes: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF'],
    },
  ])('renders exactly $size preview items for $size colors', ({ size, hexes }) => {
    const colors = colorsFromHexes(hexes);
    const { container } = render(<PalettePreview colors={colors} />);
    const items = within(container).getAllByTestId('palette-preview-item');

    expect(items).toHaveLength(size);
  });

  it('shows each color hex via Color.toHex()', () => {
    const colors = colorsFromHexes(['#aabbcc', '#112233', '#ddeeff']);
    const expectedHexes = colors.map((c) => c.toHex());

    const { container } = render(<PalettePreview colors={colors} />);
    const items = within(container).getAllByTestId('palette-preview-item');

    expect(items).toHaveLength(3);
    expectedHexes.forEach((hex, index) => {
      expect(items[index]).toHaveTextContent(hex);
    });
  });

  it('styles hex text at 14px with #212121', () => {
    const colors = colorsFromHexes(['#FF0000', '#00FF00']);
    const { container } = render(<PalettePreview colors={colors} />);
    const item = within(container).getAllByTestId('palette-preview-item')[0];

    expect(item).toHaveStyle({ fontSize: '14px', color: '#212121' });
  });
});
