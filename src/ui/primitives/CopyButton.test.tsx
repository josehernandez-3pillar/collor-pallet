import { render, fireEvent, cleanup, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { CopyButton } from './CopyButton';

afterEach(() => {
  cleanup();
});

describe('CopyButton', () => {
  it('renders a real button with data-testid="copy-hex"', () => {
    const { container } = render(<CopyButton />);
    const button = within(container).getByTestId('copy-hex');
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('exposes accessible name via default aria-label', () => {
    const { container } = render(<CopyButton />);
    expect(
      within(container).getByRole('button', { name: 'Copy hex' }),
    ).toBeInTheDocument();
  });

  it('accepts a custom aria-label', () => {
    const { container } = render(<CopyButton aria-label="Copy color hex" />);
    expect(
      within(container).getByRole('button', { name: 'Copy color hex' }),
    ).toBeInTheDocument();
  });

  it('shows Lucide-outlined Copy icon or Copy text', () => {
    const { container } = render(<CopyButton />);
    const button = within(container).getByTestId('copy-hex');
    const hasIcon = button.querySelector('svg[data-lucide="copy"], svg.copy-icon');
    const hasText = /copy/i.test(button.textContent ?? '');
    expect(Boolean(hasIcon) || hasText).toBe(true);
  });

  it('enforces min 32px touch target', () => {
    const { container } = render(<CopyButton />);
    const button = within(container).getByTestId('copy-hex');
    expect(button).toHaveStyle({
      minWidth: '32px',
      minHeight: '32px',
    });
  });

  it('calls onClick when activated', () => {
    const onClick = vi.fn();
    const { container } = render(<CopyButton onClick={onClick} />);
    fireEvent.click(within(container).getByTestId('copy-hex'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is keyboard-focusable and activatable', () => {
    const onClick = vi.fn();
    const { container } = render(<CopyButton onClick={onClick} />);
    const button = within(container).getByTestId('copy-hex');
    expect(button.tabIndex).toBeGreaterThanOrEqual(0);
    button.focus();
    expect(button).toHaveFocus();
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalled();
  });

  it('applies className', () => {
    const { container } = render(<CopyButton className="extra-copy" />);
    expect(within(container).getByTestId('copy-hex')).toHaveClass('extra-copy');
  });

  it('does not call clipboard APIs', () => {
    const writeText = vi.fn();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const { container } = render(<CopyButton />);
    fireEvent.click(within(container).getByTestId('copy-hex'));
    expect(writeText).not.toHaveBeenCalled();
  });
});
