import type { CSSProperties } from 'react';

export type InlineFeedbackVariant = 'success' | 'error';

export type InlineFeedbackProps = {
  message: string;
  variant?: InlineFeedbackVariant;
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
};

const SUCCESS_BG = '#4CAF50';
const ERROR_BG = '#F44336';
const ELEVATION_8 = '0 8px 24px rgba(0,0,0,.16)';

const baseStyle: CSSProperties = {
  margin: 0,
  padding: '8px 12px',
  borderRadius: 4,
  color: '#FFFFFF',
  fontSize: 14,
  lineHeight: 1.4,
  boxShadow: ELEVATION_8,
  boxSizing: 'border-box',
  maxWidth: 320,
};

export function variantBackground(
  variant: InlineFeedbackVariant = 'success',
): string {
  return variant === 'error' ? ERROR_BG : SUCCESS_BG;
}

export function InlineFeedback({
  message,
  variant = 'success',
  className,
  style,
  'data-testid': testId = 'inline-feedback',
}: InlineFeedbackProps) {
  return (
    <div
      role="status"
      data-testid={testId}
      data-variant={variant}
      className={['inline-feedback', className].filter(Boolean).join(' ')}
      style={{
        ...baseStyle,
        backgroundColor: variantBackground(variant),
        ...style,
      }}
    >
      {message}
    </div>
  );
}
