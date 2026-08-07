import { render, cleanup, within, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createElement } from 'react';
import { Swatch } from './Swatch';

vi.mock('./CopyButton', () => ({
  CopyButton: ({
    onClick,
    'aria-label': ariaLabel,
  }: {
    onClick?: () => void;
    'aria-label'?: string;
  }) =>
    createElement('button', {
      type: 'button',
      'data-testid': 'copy-hex',
      onClick,
      'aria-label': ariaLabel ?? 'Copy hex',
    }),
}));

afterEach(() => {
  cleanup();
});

describe('Swatch', () => {
  it('renders with data-testid="swatch"', () => {
    const { container } = render(<Swatch hex="#FF5733" name="Coral" />);
    expect(within(container).getByTestId('swatch')).toBeInTheDocument();
  });

  it('shows non-empty name and hex text', () => {
    const { container } = render(<Swatch hex="#FF5733" name="Coral" />);
    const root = within(container).getByTestId('swatch');
    expect(root).toHaveTextContent('Coral');
    expect(root).toHaveTextContent('#FF5733');
    expect(root.textContent?.trim().length).toBeGreaterThan(0);
  });

  it('sets chip background to the hex prop', () => {
    const { container } = render(<Swatch hex="#0D9488" name="Teal" />);
    const root = within(container).getByTestId('swatch');
    const chip = root.querySelector('[data-testid="swatch-chip"]');
    expect(chip).toBeTruthy();
    expect(chip).toHaveStyle({ background: '#0D9488' });
  });

  it('falls back to "Custom" when name is empty', () => {
    const { container } = render(<Swatch hex="#AABBCC" name="" />);
    const root = within(container).getByTestId('swatch');
    expect(root).toHaveTextContent('Custom');
    expect(root.textContent).not.toMatch(/^\s*$/);
  });

  it('falls back to "Custom" when name is whitespace-only', () => {
    const { container } = render(<Swatch hex="#AABBCC" name="   " />);
    const root = within(container).getByTestId('swatch');
    expect(root).toHaveTextContent('Custom');
    const nameEl = within(root).getByTestId('swatch-name');
    expect(nameEl.textContent?.trim().length).toBeGreaterThan(0);
  });

  it('displays normalized hex matching /^#[0-9A-Fa-f]{6}$/', () => {
    const hex = '#AbCdEf';
    const { container } = render(<Swatch hex={hex} name="Sample" />);
    const hexEl = within(container).getByTestId('swatch-hex');
    expect(hexEl.textContent).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(hexEl.textContent).toBe(hex);
  });

  it('uses design tokens for chip, name, hex, and stack gap', () => {
    const { container } = render(<Swatch hex="#FF0000" name="Red" />);
    const root = within(container).getByTestId('swatch');
    expect(root).toHaveStyle({ gap: '8px', background: '#FFFFFF' });

    const chip = within(root).getByTestId('swatch-chip');
    expect(chip).toHaveStyle({
      border: '1px solid #E0E0E0',
      width: '48px',
      height: '48px',
    });

    const nameEl = within(root).getByTestId('swatch-name');
    expect(nameEl).toHaveStyle({
      color: '#212121',
      fontSize: '14px',
      fontWeight: '500',
    });

    const hexEl = within(root).getByTestId('swatch-hex');
    expect(hexEl).toHaveStyle({ color: '#757575', fontSize: '12px' });
  });

  it('applies optional className to the root', () => {
    const { container } = render(
      <Swatch hex="#112233" name="Navy" className="my-swatch" />,
    );
    expect(within(container).getByTestId('swatch')).toHaveClass('my-swatch');
  });

  it('without onCopy does not render copy control and does not crash', () => {
    const { container } = render(<Swatch hex="#112233" name="Navy" />);
    const root = within(container).getByTestId('swatch');
    expect(within(root).queryByTestId('copy-hex')).toBeNull();
    expect(root.querySelector('button')).toBeNull();
    expect(within(root).getByTestId('swatch-name')).toHaveTextContent('Navy');
    expect(within(root).getByTestId('swatch-hex')).toHaveTextContent('#112233');
  });

  it('when onCopy is provided, exposes copy control with data-testid="copy-hex"', () => {
    const onCopy = vi.fn();
    const { container } = render(
      <Swatch hex="#AABBCC" name="Slate" onCopy={onCopy} />,
    );
    const root = within(container).getByTestId('swatch');
    expect(within(root).getByTestId('copy-hex')).toBeInTheDocument();
  });

  it('invokes onCopy when copy control is activated', () => {
    const onCopy = vi.fn();
    const { container } = render(
      <Swatch hex="#AABBCC" name="Slate" onCopy={onCopy} />,
    );
    fireEvent.click(within(container).getByTestId('copy-hex'));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it('keeps name, hex, and chip visible when onCopy is provided', () => {
    const { container } = render(
      <Swatch hex="#FF5733" name="Coral" onCopy={() => {}} />,
    );
    const root = within(container).getByTestId('swatch');
    expect(within(root).getByTestId('swatch-chip')).toBeInTheDocument();
    expect(within(root).getByTestId('swatch-name')).toHaveTextContent('Coral');
    expect(within(root).getByTestId('swatch-hex')).toHaveTextContent('#FF5733');
  });

  it('hex remains visible after copy is activated', () => {
    const onCopy = vi.fn();
    const { container } = render(
      <Swatch hex="#0D9488" name="Teal" onCopy={onCopy} />,
    );
    fireEvent.click(within(container).getByTestId('copy-hex'));
    expect(onCopy).toHaveBeenCalled();
    expect(within(container).getByTestId('swatch-hex')).toHaveTextContent(
      '#0D9488',
    );
    expect(within(container).getByTestId('swatch-name')).toHaveTextContent(
      'Teal',
    );
  });

  it('never renders blank name or blank hex text', () => {
    const { container } = render(<Swatch hex="#123456" name="" />);
    const nameEl = within(container).getByTestId('swatch-name');
    const hexEl = within(container).getByTestId('swatch-hex');
    expect(nameEl.textContent?.trim().length).toBeGreaterThan(0);
    expect(hexEl.textContent?.trim().length).toBeGreaterThan(0);
  });
});
