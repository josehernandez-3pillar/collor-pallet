import type { CSSProperties } from 'react';

import { CopyButton } from './CopyButton';

export type SwatchProps = {
  hex: string;
  name: string;
  onCopy?: () => void;
  className?: string;
};

const SURFACE = '#FFFFFF';
const BORDER = '#E0E0E0';
const TEXT = '#212121';
const TEXT_MUTED = '#757575';
const STACK_GAP = 8;
const CHIP_SIZE = 48;

const rootStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: STACK_GAP,
  background: SURFACE,
  margin: 0,
  padding: 0,
  boxSizing: 'border-box',
};

const chipStyle = (hex: string): CSSProperties => ({
  width: CHIP_SIZE,
  height: CHIP_SIZE,
  background: hex,
  border: `1px solid ${BORDER}`,
  borderRadius: 4,
  boxSizing: 'border-box',
  flexShrink: 0,
});

const nameStyle: CSSProperties = {
  color: TEXT,
  fontSize: 14,
  fontWeight: 500,
  lineHeight: 1.2,
  margin: 0,
};

const hexStyle: CSSProperties = {
  color: TEXT_MUTED,
  fontSize: 12,
  fontWeight: 400,
  lineHeight: 1.2,
  margin: 0,
};

function displayName(name: string): string {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed : 'Custom';
}

export function Swatch({ hex, name, onCopy, className }: SwatchProps) {
  const label = displayName(name);

  return (
    <div
      className={['swatch', className].filter(Boolean).join(' ')}
      style={rootStyle}
      data-testid="swatch"
    >
      <div
        data-testid="swatch-chip"
        style={chipStyle(hex)}
        aria-hidden="true"
      />
      <p data-testid="swatch-name" style={nameStyle}>
        {label}
      </p>
      <p data-testid="swatch-hex" style={hexStyle}>
        {hex}
      </p>
      {onCopy ? <CopyButton onClick={onCopy} /> : null}
    </div>
  );
}
