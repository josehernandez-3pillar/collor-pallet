import { render, fireEvent, cleanup, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { SegmentedControl } from './SegmentedControl';

const OPTIONS = [
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
];

afterEach(() => {
  cleanup();
});

describe('SegmentedControl', () => {
  it('renders all option labels', () => {
    const { container } = render(
      <SegmentedControl
        options={OPTIONS}
        value="3"
        onChange={() => undefined}
        aria-label="Palette size"
      />,
    );
    const root = within(container);
    for (const opt of OPTIONS) {
      expect(root.getByRole('radio', { name: opt.label })).toBeInTheDocument();
    }
  });

  it('marks the controlled value as selected (aria-checked + styles)', () => {
    const { container } = render(
      <SegmentedControl
        options={OPTIONS}
        value="4"
        onChange={() => undefined}
        aria-label="Palette size"
      />,
    );
    const selected = within(container).getByRole('radio', { name: '4' });
    expect(selected).toHaveAttribute('aria-checked', 'true');
    expect(selected).toHaveStyle({
      backgroundColor: '#0D9488',
      color: '#FFFFFF',
    });

    const unselected = within(container).getByRole('radio', { name: '2' });
    expect(unselected).toHaveAttribute('aria-checked', 'false');
    expect(unselected).toHaveStyle({
      backgroundColor: '#FFFFFF',
      color: '#212121',
    });
  });

  it('fires onChange with the option value when a segment is clicked', () => {
    const onChange = vi.fn();
    const { container } = render(
      <SegmentedControl
        options={OPTIONS}
        value="2"
        onChange={onChange}
        aria-label="Palette size"
      />,
    );
    fireEvent.click(within(container).getByRole('radio', { name: '5' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('5');
  });

  it('exposes radiogroup with aria-label and applies className', () => {
    const { container } = render(
      <SegmentedControl
        options={OPTIONS}
        value="3"
        onChange={() => undefined}
        aria-label="Harmony mode"
        className="my-segments"
      />,
    );
    const group = within(container).getByRole('radiogroup', {
      name: 'Harmony mode',
    });
    expect(group).toHaveClass('my-segments');
  });

  it('segments are keyboard-focusable and activate via Enter/Space', () => {
    const onChange = vi.fn();
    const { container } = render(
      <SegmentedControl
        options={OPTIONS}
        value="2"
        onChange={onChange}
        aria-label="Palette size"
      />,
    );
    const segment = within(container).getByRole('radio', { name: '3' });
    expect(segment.tabIndex).toBeGreaterThanOrEqual(0);
    segment.focus();
    expect(segment).toHaveFocus();

    fireEvent.keyDown(segment, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('3');

    onChange.mockClear();
    fireEvent.keyDown(segment, { key: ' ' });
    expect(onChange).toHaveBeenCalledWith('3');
  });

  it('supports arrow-key navigation between segments', () => {
    const onChange = vi.fn();
    const { container } = render(
      <SegmentedControl
        options={OPTIONS}
        value="2"
        onChange={onChange}
        aria-label="Palette size"
      />,
    );
    const first = within(container).getByRole('radio', { name: '2' });
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('3');
  });

  it('uses design tokens for border and min segment height', () => {
    const { container } = render(
      <SegmentedControl
        options={OPTIONS}
        value="2"
        onChange={() => undefined}
        aria-label="Palette size"
      />,
    );
    const group = within(container).getByRole('radiogroup');
    expect(group).toHaveStyle({ borderColor: '#E0E0E0', width: '100%' });

    const segment = within(container).getByRole('radio', { name: '2' });
    expect(segment).toHaveStyle({ minHeight: '32px' });
  });

  it('contains no auth or login UI', () => {
    const { container } = render(
      <SegmentedControl
        options={OPTIONS}
        value="2"
        onChange={() => undefined}
        aria-label="Palette size"
      />,
    );
    expect(container.textContent?.toLowerCase()).not.toMatch(/log\s*in|sign\s*in|password|account/);
  });
});
