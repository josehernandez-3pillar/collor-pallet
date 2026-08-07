import { render, cleanup, within } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { Toast } from './Toast';

afterEach(() => {
  cleanup();
});

describe('Toast', () => {
  it('renders nothing visible when message is null', () => {
    const { container } = render(<Toast message={null} />);
    expect(container.querySelector('[data-testid="toast"]')).toBeNull();
    expect(container.textContent).toBe('');
  });

  it('shows the controlled message when set', () => {
    const { container } = render(
      <Toast message="Copied #AABBCC" variant="success" />,
    );
    const toast = within(container).getByTestId('toast');
    expect(toast).toHaveTextContent('Copied #AABBCC');
  });

  it('applies success token background', () => {
    const { container } = render(
      <Toast message="Copied #AABBCC" variant="success" />,
    );
    expect(within(container).getByTestId('toast')).toHaveStyle({
      backgroundColor: '#4CAF50',
    });
  });

  it('applies error token background', () => {
    const { container } = render(
      <Toast message="Could not copy to clipboard" variant="error" />,
    );
    expect(within(container).getByTestId('toast')).toHaveStyle({
      backgroundColor: '#F44336',
    });
  });

  it('defaults variant to success when omitted', () => {
    const { container } = render(<Toast message="Copied #112233" />);
    expect(within(container).getByTestId('toast')).toHaveStyle({
      backgroundColor: '#4CAF50',
    });
  });

  it('is fixed top-right with 16px inset', () => {
    const { container } = render(
      <Toast message="Copied #AABBCC" variant="success" />,
    );
    expect(within(container).getByTestId('toast')).toHaveStyle({
      position: 'fixed',
      top: '16px',
      right: '16px',
    });
  });

  it('uses elevation 8 shadow and 14px text', () => {
    const { container } = render(
      <Toast message="Copied #AABBCC" variant="success" />,
    );
    const toast = within(container).getByTestId('toast');
    expect(toast).toHaveStyle({
      boxShadow: '0 8px 24px rgba(0,0,0,.16)',
      fontSize: '14px',
    });
  });

  it('applies className', () => {
    const { container } = render(
      <Toast message="Copied #AABBCC" className="host-toast" />,
    );
    expect(within(container).getByTestId('toast')).toHaveClass('host-toast');
  });

  it('renders host-provided error message text as-is', () => {
    const { container } = render(
      <Toast message="Could not copy to clipboard" variant="error" />,
    );
    expect(within(container).getByTestId('toast')).toHaveTextContent(
      'Could not copy to clipboard',
    );
  });
});
