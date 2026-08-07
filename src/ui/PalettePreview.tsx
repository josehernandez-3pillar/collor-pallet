import type { CSSProperties } from 'react';

import type { Color } from '../domain/color';

export type PalettePreviewProps = {
  colors: Color[];
};

const itemStyle: CSSProperties = {
  color: '#212121',
  fontSize: 14,
  margin: 0,
};

const listStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
};

export function PalettePreview({ colors }: PalettePreviewProps) {
  return (
    <ul style={listStyle} data-testid="palette-preview">
      {colors.map((color, index) => (
        <li
          key={`${color.toHex()}-${index}`}
          data-testid="palette-preview-item"
          style={itemStyle}
        >
          {color.toHex()}
        </li>
      ))}
    </ul>
  );
}
