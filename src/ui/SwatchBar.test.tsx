import { render, cleanup, within, fireEvent } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { SwatchBar } from './SwatchBar';

vi.mock('./primitives/Swatch', () => ({
  Swatch: ({
    hex,
    name,
    onCopy,
  }: {
    hex: string;
    name: string;
    onCopy?: () => void;
  }) =>
    createElement(
      'div',
      { 'data-testid': 'swatch' },
      createElement('span', { 'data-testid': 'swatch-name' }, name),
      createElement('span', { 'data-testid': 'swatch-hex' }, hex),
      onCopy
        ? createElement('button', {
            type: 'button',
            'data-testid': 'copy-hex',
            onClick: onCopy,
          })
        : null,
    ),
}));

afterEach(() => {
  cleanup();
});

const SAMPLE_ITEMS = [
  { hex: '#FF0000', name: 'Red', index: 0 },
  { hex: '#00FF00', name: 'Lime', index: 1 },
  { hex: '#0000FF', name: 'Blue', index: 2 },
  { hex: '#FFFF00', name: 'Yellow', index: 3 },
  { hex: '#FF00FF', name: 'Magenta', index: 4 },
];

describe('SwatchBar', () => {
  it('exposes role="list" on the bar container', () => {
    const { container } = render(<SwatchBar items={SAMPLE_ITEMS.slice(0, 2)} />);
    expect(within(container).getByRole('list')).toBeInTheDocument();
  });

  it('renders each item as role="listitem"', () => {
    const items = SAMPLE_ITEMS.slice(0, 3);
    const { container } = render(<SwatchBar items={items} />);
    expect(within(container).getAllByRole('listitem')).toHaveLength(3);
  });

  it.each([
    { n: 0, items: [] as typeof SAMPLE_ITEMS },
    { n: 1, items: SAMPLE_ITEMS.slice(0, 1) },
    { n: 2, items: SAMPLE_ITEMS.slice(0, 2) },
    { n: 5, items: SAMPLE_ITEMS },
  ])('maps $n items to exactly $n swatches', ({ n, items }) => {
    const { container } = render(<SwatchBar items={items} />);
    if (n === 0) {
      expect(within(container).queryAllByTestId('swatch')).toHaveLength(0);
      expect(within(container).queryAllByRole('listitem')).toHaveLength(0);
      expect(within(container).getByRole('list')).toBeInTheDocument();
      return;
    }
    expect(within(container).getAllByTestId('swatch')).toHaveLength(n);
    expect(within(container).getAllByRole('listitem')).toHaveLength(n);
  });

  it('passes name and hex through to each Swatch', () => {
    const items = SAMPLE_ITEMS.slice(0, 3);
    const { container } = render(<SwatchBar items={items} />);
    const swatches = within(container).getAllByTestId('swatch');
    items.forEach((item, i) => {
      expect(within(swatches[i]).getByTestId('swatch-name')).toHaveTextContent(
        item.name,
      );
      expect(within(swatches[i]).getByTestId('swatch-hex')).toHaveTextContent(
        item.hex,
      );
    });
  });

  it('updates rendered swatches when items prop changes', () => {
    const { container, rerender } = render(
      <SwatchBar items={[{ hex: '#FF0000', name: 'Red', index: 0 }]} />,
    );
    expect(within(container).getByTestId('swatch-name')).toHaveTextContent('Red');

    rerender(
      <SwatchBar items={[{ hex: '#0000FF', name: 'Blue', index: 0 }]} />,
    );
    expect(within(container).getByTestId('swatch-name')).toHaveTextContent('Blue');
    expect(within(container).getByTestId('swatch-hex')).toHaveTextContent(
      '#0000FF',
    );
  });

  it('uses horizontal wrap with 16px gap and 24px margin-top', () => {
    const { container } = render(<SwatchBar items={SAMPLE_ITEMS.slice(0, 2)} />);
    const bar = within(container).getByRole('list');
    expect(bar).toHaveStyle({
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px',
      marginTop: '24px',
    });
  });

  it('applies optional className on the bar', () => {
    const { container } = render(
      <SwatchBar items={SAMPLE_ITEMS.slice(0, 1)} className="my-swatch-bar" />,
    );
    expect(within(container).getByRole('list')).toHaveClass('my-swatch-bar');
  });

  it('without onCopy does not crash and does not render copy controls', () => {
    const writeText = vi.fn();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { container } = render(<SwatchBar items={SAMPLE_ITEMS.slice(0, 2)} />);
    expect(within(container).queryAllByTestId('copy-hex')).toHaveLength(0);
    expect(
      container.querySelector('button,[data-testid="copy-button"]'),
    ).toBeNull();
    expect(writeText).not.toHaveBeenCalled();
    expect(within(container).getAllByRole('listitem')).toHaveLength(2);
  });

  it('with onCopy, each swatch exposes copy-hex and click passes that item hex', () => {
    const onCopy = vi.fn();
    const items = SAMPLE_ITEMS.slice(0, 3);
    const { container } = render(<SwatchBar items={items} onCopy={onCopy} />);

    const copyButtons = within(container).getAllByTestId('copy-hex');
    expect(copyButtons).toHaveLength(3);

    fireEvent.click(copyButtons[1]);
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(onCopy).toHaveBeenCalledWith('#00FF00');

    fireEvent.click(copyButtons[0]);
    expect(onCopy).toHaveBeenCalledWith('#FF0000');
  });

  it('with onCopy, preserves list/listitem roles and keeps hex visible', () => {
    const { container } = render(
      <SwatchBar items={SAMPLE_ITEMS.slice(0, 2)} onCopy={() => {}} />,
    );
    expect(within(container).getByRole('list')).toBeInTheDocument();
    expect(within(container).getAllByRole('listitem')).toHaveLength(2);
    const swatches = within(container).getAllByTestId('swatch');
    expect(within(swatches[0]).getByTestId('swatch-hex')).toHaveTextContent(
      '#FF0000',
    );
    expect(within(swatches[1]).getByTestId('swatch-hex')).toHaveTextContent(
      '#00FF00',
    );
  });

  it('supports duplicate hex values via stable index keys', () => {
    const items = [
      { hex: '#FF0000', name: 'Red A', index: 0 },
      { hex: '#FF0000', name: 'Red B', index: 1 },
    ];
    const { container } = render(<SwatchBar items={items} />);
    const swatches = within(container).getAllByTestId('swatch');
    expect(swatches).toHaveLength(2);
    expect(within(swatches[0]).getByTestId('swatch-name')).toHaveTextContent(
      'Red A',
    );
    expect(within(swatches[1]).getByTestId('swatch-name')).toHaveTextContent(
      'Red B',
    );
  });

  it('contains no auth or login UI', () => {
    const { container } = render(<SwatchBar items={SAMPLE_ITEMS.slice(0, 1)} />);
    expect(container.textContent?.toLowerCase()).not.toMatch(
      /log\s*in|sign\s*in|password|account/,
    );
  });
});
