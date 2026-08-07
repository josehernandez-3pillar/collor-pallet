import { render, fireEvent, cleanup, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { ColorWheelBlock } from './ColorWheelBlock';

vi.mock('react-colorful', () => ({
  HexColorPicker: ({
    color,
    onChange,
  }: {
    color: string;
    onChange: (hex: string) => void;
  }) => (
    <button
      type="button"
      data-testid="mock-hex-picker"
      data-color={color}
      onClick={() => onChange('#00ff00')}
    >
      picker
    </button>
  ),
}));

afterEach(() => {
  cleanup();
});

describe('ColorWheelBlock', () => {
  it('renders HexColorPicker wrapper with test id', () => {
    const { container } = render(
      <ColorWheelBlock hex="#336699" onChange={() => undefined} />,
    );
    const root = within(container);
    expect(root.getByTestId('color-wheel-block')).toBeInTheDocument();
    expect(root.getByTestId('mock-hex-picker')).toHaveAttribute(
      'data-color',
      '#336699',
    );
  });

  it('forwards onChange hex from HexColorPicker', () => {
    const onChange = vi.fn();
    const { container } = render(
      <ColorWheelBlock hex="#FF0000" onChange={onChange} />,
    );
    fireEvent.click(within(container).getByTestId('mock-hex-picker'));
    expect(onChange).toHaveBeenCalledWith('#00ff00');
  });
});
