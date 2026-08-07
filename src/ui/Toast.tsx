import type { CSSProperties } from 'react';
import {
  InlineFeedback,
  type InlineFeedbackVariant,
} from './primitives/InlineFeedback';

export type ToastProps = {
  message: string | null;
  variant?: InlineFeedbackVariant;
  className?: string;
};

const toastPositionStyle: CSSProperties = {
  position: 'fixed',
  top: 16,
  right: 16,
  zIndex: 1000,
};

export function Toast({
  message,
  variant = 'success',
  className,
}: ToastProps) {
  if (message == null || message === '') {
    return null;
  }

  return (
    <InlineFeedback
      message={message}
      variant={variant}
      className={['toast', className].filter(Boolean).join(' ')}
      style={toastPositionStyle}
      data-testid="toast"
    />
  );
}
