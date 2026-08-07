import type { CSSProperties, MouseEventHandler } from 'react';

export type CopyButtonProps = {
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
  'aria-label'?: string;
};

const MIN_TARGET = 32;

const buttonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: MIN_TARGET,
  minHeight: MIN_TARGET,
  width: MIN_TARGET,
  height: MIN_TARGET,
  padding: 0,
  margin: 0,
  border: '1px solid #E0E0E0',
  borderRadius: 4,
  background: '#FFFFFF',
  color: '#212121',
  cursor: 'pointer',
  boxSizing: 'border-box',
  outlineOffset: 2,
};

/** Lucide-style outlined Copy icon (no lucide-react dependency). */
function CopyIcon() {
  return (
    <svg
      className="copy-icon"
      data-lucide="copy"
      xmlns="http://www.w3.org/2000/svg"
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

export function CopyButton({
  onClick,
  className,
  'aria-label': ariaLabel = 'Copy hex',
}: CopyButtonProps) {
  return (
    <button
      type="button"
      data-testid="copy-hex"
      aria-label={ariaLabel}
      className={['copy-button', className].filter(Boolean).join(' ')}
      style={buttonStyle}
      onClick={onClick}
    >
      <CopyIcon />
    </button>
  );
}
