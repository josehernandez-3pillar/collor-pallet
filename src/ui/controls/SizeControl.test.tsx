import { render, fireEvent, cleanup, within, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { SizeControl } from './SizeControl';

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

describe('SizeControl', () => {
  it('wraps SegmentedControl with aria-label Palette size', () => {
    render(<SizeControl value={5} onChange={() => undefined} />);
    expect(screen.getByRole('group', { name: 'Palette size' })).toBeInTheDocument();
    expect(screen.getByTestId('mock-segmented')).toHaveAttribute('data-value', '5');
  });

  it('offers only sizes 2, 3, 4, and 5', () => {
    const { container } = render(
      <SizeControl value={4} onChange={() => undefined} />,
    );
    const buttons = within(container).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['2', '3', '4', '5']);
    expect(buttons.map((b) => b.getAttribute('data-option-value'))).toEqual([
      '2',
      '3',
      '4',
      '5',
    ]);
  });

  it('calls onChange with number when size 4 is selected', () => {
    const onChange = vi.fn();
    const { container } = render(<SizeControl value={5} onChange={onChange} />);
    fireEvent.click(within(container).getByText('4'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('selecting the same size still invokes onChange (idempotent value)', () => {
    const onChange = vi.fn();
    const { container } = render(<SizeControl value={3} onChange={onChange} />);
    fireEvent.click(within(container).getByText('3'));
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('never offers illegal sizes', () => {
    const { container } = render(
      <SizeControl value={2} onChange={() => undefined} />,
    );
    const values = within(container)
      .getAllByRole('button')
      .map((b) => b.getAttribute('data-option-value'));
    expect(values).not.toContain('1');
    expect(values).not.toContain('6');
    expect(values).not.toContain('0');
  });

  it('renders without auth UI', () => {
    const { container } = render(
      <SizeControl value={2} onChange={() => undefined} />,
    );
    expect(container.textContent?.toLowerCase()).not.toMatch(/log.?in|sign.?in|password|auth/);
  });
});
