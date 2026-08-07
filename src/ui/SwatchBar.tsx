import type { CSSProperties } from 'react';

import { Swatch } from './primitives/Swatch';

export type SwatchBarItem = {
  hex: string;
  name: string;
  index: number;
};

export type SwatchBarProps = {
  items: SwatchBarItem[];
  onCopy?: (hex: string) => void;
  className?: string;
};

const GAP = 16;
const MARGIN_TOP = 24;

const barStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: GAP,
  marginTop: MARGIN_TOP,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
  padding: 0,
  boxSizing: 'border-box',
  width: '100%',
  maxWidth: 560,
};

export function SwatchBar({ items, onCopy, className }: SwatchBarProps) {
  return (
    <div
      className={['swatch-bar', className].filter(Boolean).join(' ')}
      style={barStyle}
      role="list"
      data-testid="swatch-bar"
    >
      {items.map((item) => (
        <div
          key={`${item.index}-${item.hex}`}
          role="listitem"
          data-testid="swatch-bar-item"
        >
          <Swatch
            hex={item.hex}
            name={item.name}
            onCopy={onCopy ? () => onCopy(item.hex) : undefined}
          />
        </div>
      ))}
    </div>
  );
}
