import { render, fireEvent, cleanup, within, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { HarmonyControl } from './HarmonyControl';

vi.mock('../primitives/SegmentedControl', () => ({
  SegmentedControl: ({
    options,
    value,
    onChange,
    'aria-label': ariaLabel,
    className,
  }: {
    options: { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
    'aria-label'?: string;
    className?: string;
  }) => (
    <div
      role="group"
      aria-label={ariaLabel}
      data-testid="mock-segmented"
      data-value={value}
      className={className}
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          data-option-value={opt.value}
          data-option-label={opt.label}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  ),
}));

afterEach(() => {
  cleanup();
});

describe('HarmonyControl', () => {
  it('wraps SegmentedControl with aria-label Harmony mode', () => {
    render(
      <HarmonyControl value="analogous" onChange={() => undefined} />,
    );
    expect(
      screen.getByRole('group', { name: 'Harmony mode' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('mock-segmented')).toHaveAttribute(
      'data-value',
      'analogous',
    );
  });

  it('offers complementary, analogous, and triadic with human labels', () => {
    const { container } = render(
      <HarmonyControl value="complementary" onChange={() => undefined} />,
    );
    const buttons = within(container).getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('data-option-value'))).toEqual([
      'complementary',
      'analogous',
      'triadic',
    ]);
    expect(buttons.map((b) => b.getAttribute('data-option-label'))).toEqual([
      'Complementary',
      'Analogous',
      'Triadic',
    ]);
    expect(buttons.map((b) => b.textContent)).toEqual([
      'Complementary',
      'Analogous',
      'Triadic',
    ]);
  });

  it("calls onChange with 'complementary' when that mode is selected", () => {
    const onChange = vi.fn();
    const { container } = render(
      <HarmonyControl value="analogous" onChange={onChange} />,
    );
    fireEvent.click(within(container).getByText('Complementary'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('complementary');
  });

  it('never offers illegal harmony modes', () => {
    const { container } = render(
      <HarmonyControl value="triadic" onChange={() => undefined} />,
    );
    const values = within(container)
      .getAllByRole('button')
      .map((b) => b.getAttribute('data-option-value'));
    expect(values).toHaveLength(3);
    expect(values).not.toContain('tetradic');
    expect(values).not.toContain('split-complementary');
    expect(values).not.toContain('monochromatic');
  });

  it('renders without auth UI', () => {
    const { container } = render(
      <HarmonyControl value="triadic" onChange={() => undefined} />,
    );
    expect(container.textContent?.toLowerCase()).not.toMatch(
      /log.?in|sign.?in|password|auth/,
    );
  });
});
