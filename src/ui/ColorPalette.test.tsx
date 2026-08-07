import {
  render,
  screen,
  fireEvent,
  within,
  cleanup,
  waitFor,
} from '@testing-library/react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { ColorPalette } from './ColorPalette';
import type { ClipboardPort } from '../application/ports/clipboard';
import { DomainError } from '../domain/color';
import { generatePalette } from '../application/generate-palette';
import { resolveColorName } from '../application/resolve-color-name';

vi.mock('react-colorful', () => ({
  HexColorPicker: ({
    color,
    onChange,
  }: {
    color: string;
    onChange: (hex: string) => void;
  }) => (
    <div data-testid="mock-hex-picker" data-color={color}>
      <button type="button" onClick={() => onChange('#00FF00')}>
        set-green
      </button>
      <button type="button" onClick={() => onChange('#AABBCC')}>
        set-aabbcc
      </button>
      <button type="button" onClick={() => onChange('not-a-hex')}>
        set-invalid
      </button>
      <button type="button" onClick={() => onChange('#00FF00')}>
        set-green-again
      </button>
    </div>
  ),
}));

vi.mock('../application/generate-palette', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../application/generate-palette')>();
  return {
    ...actual,
    generatePalette: vi.fn(actual.generatePalette),
  };
});

vi.mock('../application/resolve-color-name', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../application/resolve-color-name')>();
  return {
    ...actual,
    resolveColorName: vi.fn(actual.resolveColorName),
  };
});

beforeEach(async () => {
  const actualGenerate =
    await vi.importActual<typeof import('../application/generate-palette')>(
      '../application/generate-palette',
    );
  vi.mocked(generatePalette).mockImplementation(actualGenerate.generatePalette);

  const actualResolve =
    await vi.importActual<typeof import('../application/resolve-color-name')>(
      '../application/resolve-color-name',
    );
  vi.mocked(resolveColorName).mockImplementation(actualResolve.resolveColorName);
});

afterEach(() => {
  cleanup();
  vi.mocked(generatePalette).mockReset();
  vi.mocked(resolveColorName).mockReset();
});

const HEX_RRGGBB = /^#[0-9A-Fa-f]{6}$/;

function clickSize(n: 2 | 3 | 4 | 5) {
  fireEvent.click(screen.getByRole('radio', { name: String(n) }));
}

function clickHarmony(label: string) {
  fireEvent.click(screen.getByRole('radio', { name: label }));
}

function expectSwatchesLabeled(count: number) {
  const swatches = screen.getAllByTestId('swatch');
  expect(swatches).toHaveLength(count);
  swatches.forEach((node) => {
    expect(node.textContent || '').toMatch(/#[0-9A-Fa-f]{6}/);
    const name = within(node).getByTestId('swatch-name').textContent?.trim() ?? '';
    const hex = within(node).getByTestId('swatch-hex').textContent?.trim() ?? '';
    expect(name.length).toBeGreaterThan(0);
    expect(hex).toMatch(HEX_RRGGBB);
  });
}

describe('ColorPalette wheel', () => {
  it('shows default hex normalized', () => {
    render(<ColorPalette defaultHex="#336699" />);
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#336699');
    expect(screen.getByTestId('base-hex').textContent).toMatch(HEX_RRGGBB);
  });

  it('coerces invalid defaultHex without throwing', () => {
    expect(() => render(<ColorPalette defaultHex="bad" />)).not.toThrow();
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#FF0000');
  });

  it('coerces missing defaultHex to safe default', () => {
    render(<ColorPalette />);
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#FF0000');
  });

  it('updates hex readout when wheel onChange fires', () => {
    render(<ColorPalette defaultHex="#336699" />);
    fireEvent.click(screen.getByText('set-green'));
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#00FF00');
    expect(screen.getByTestId('base-hex').textContent).toMatch(HEX_RRGGBB);
  });

  it('normalizes lowercase hex from picker to uppercase #RRGGBB', () => {
    render(<ColorPalette defaultHex="#FF0000" />);
    fireEvent.click(screen.getByText('set-aabbcc'));
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#AABBCC');
  });

  it('ignores invalid transient picker hex and keeps previous', () => {
    render(<ColorPalette defaultHex="#336699" />);
    fireEvent.click(screen.getByText('set-invalid'));
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#336699');
  });

  it('keeps same hex when same color selected again (idempotent)', () => {
    render(<ColorPalette defaultHex="#FF0000" />);
    fireEvent.click(screen.getByText('set-green'));
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#00FF00');
    fireEvent.click(screen.getByText('set-green-again'));
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#00FF00');
  });

  it('places color wheel above swatch bar', () => {
    render(<ColorPalette defaultHex="#336699" />);
    const root = screen.getByTestId('color-palette');
    const wheel = within(root).getByTestId('color-wheel-block');
    const bar = within(root).getByTestId('swatch-bar');
    expect(
      wheel.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('shows interactive wheel region instead of stub placeholder text', () => {
    render(<ColorPalette />);
    expect(screen.getByTestId('color-wheel-block')).toBeInTheDocument();
    expect(screen.queryByText(/Stub — color wheel/i)).not.toBeInTheDocument();
  });

  it('renders heading Color Palette without auth gate', () => {
    render(<ColorPalette />);
    expect(screen.getByRole('heading', { name: 'Color Palette' })).toBeInTheDocument();
    expect(screen.getByTestId('color-palette')).toBeInTheDocument();
  });
});

describe('ColorPalette size and harmony wiring', () => {
  it('shows 3 swatches when size 3 selected', () => {
    render(<ColorPalette defaultSize={3} defaultHex="#FF0000" />);
    expectSwatchesLabeled(3);
  });

  it('shows 2 swatches when size 2 selected', () => {
    render(<ColorPalette defaultSize={5} defaultHex="#FF0000" />);
    clickSize(2);
    expectSwatchesLabeled(2);
  });

  it.each([2, 3, 4, 5] as const)(
    'swatch length matches size %i',
    (n) => {
      render(<ColorPalette defaultSize={n} defaultHex="#336699" />);
      expectSwatchesLabeled(n);
    },
  );

  it('renders named swatches under the wheel for size 4', () => {
    render(<ColorPalette defaultSize={4} defaultHex="#336699" />);
    const swatches = screen.getAllByTestId('swatch');
    expect(swatches).toHaveLength(4);
    swatches.forEach((node) => {
      expect(node.textContent || '').toMatch(/#[0-9A-Fa-f]{6}/);
    });
  });

  it('renders named swatches under the wheel for size 5', () => {
    render(<ColorPalette defaultSize={5} defaultHex="#336699" />);
    const swatches = screen.getAllByTestId('swatch');
    expect(swatches).toHaveLength(5);
    swatches.forEach((node) => {
      expect(node.textContent || '').toMatch(/#[0-9A-Fa-f]{6}/);
    });
  });

  it('applies documented defaults size 5 and analogous when props omitted', () => {
    render(<ColorPalette defaultHex="#FF0000" />);
    expectSwatchesLabeled(5);
    expect(screen.getByRole('radio', { name: '5' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('radio', { name: 'Analogous' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('applies defaultSize and defaultHarmony from props', () => {
    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={4}
        defaultHarmony="triadic"
      />,
    );
    expectSwatchesLabeled(4);
    expect(screen.getByRole('radio', { name: '4' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('radio', { name: 'Triadic' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('mode switch regenerates swatches without remounting wheel', () => {
    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={3}
        defaultHarmony="analogous"
      />,
    );
    const wheelBefore = screen.getByTestId('color-wheel-block');
    const before = screen
      .getAllByTestId('swatch-hex')
      .map((el) => el.textContent);

    clickHarmony('Complementary');

    const after = screen
      .getAllByTestId('swatch-hex')
      .map((el) => el.textContent);
    expect(after).toHaveLength(3);
    expect(after).not.toEqual(before);
    expect(screen.getByTestId('color-wheel-block')).toBe(wheelBefore);
  });

  it('wheel change regenerates swatches with current size and mode', () => {
    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={3}
        defaultHarmony="complementary"
      />,
    );
    expect(screen.getAllByTestId('swatch-hex')[0]).toHaveTextContent('#FF0000');

    fireEvent.click(screen.getByText('set-green'));

    const hexes = screen.getAllByTestId('swatch-hex');
    expect(hexes).toHaveLength(3);
    expect(hexes[0]).toHaveTextContent('#00FF00');
    expect(screen.getByTestId('base-hex')).toHaveTextContent('#00FF00');
  });

  it('layout order is wheel → controls → swatch bar', () => {
    render(<ColorPalette defaultHex="#336699" />);
    const root = screen.getByTestId('color-palette');
    const wheel = within(root).getByTestId('color-wheel-block');
    const controls = within(root).getByTestId('palette-controls');
    const bar = within(root).getByTestId('swatch-bar');

    expect(
      wheel.compareDocumentPosition(controls) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      controls.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.queryByTestId('palette-preview')).not.toBeInTheDocument();
  });

  it('calls onPaletteChange with hex, filled name, and index', () => {
    const onPaletteChange = vi.fn();
    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={2}
        defaultHarmony="analogous"
        onPaletteChange={onPaletteChange}
      />,
    );
    expect(onPaletteChange).toHaveBeenCalled();
    const last = onPaletteChange.mock.calls.at(-1)?.[0];
    expect(last).toHaveLength(2);
    expect(last[0]).toEqual({
      hex: '#FF0000',
      name: resolveColorName('#FF0000'),
      index: 0,
    });
    expect(last[0].name.trim().length).toBeGreaterThan(0);
    expect(last[1]).toMatchObject({ index: 1 });
    expect(last[1].hex).toMatch(HEX_RRGGBB);
    expect(last[1].name.trim().length).toBeGreaterThan(0);
  });

  it('uses Custom name when resolveColorName fails', () => {
    vi.mocked(resolveColorName).mockImplementation(() => {
      throw new Error('resolve failed');
    });
    const onPaletteChange = vi.fn();
    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={2}
        onPaletteChange={onPaletteChange}
      />,
    );
    const names = screen.getAllByTestId('swatch-name');
    names.forEach((el) => {
      expect(el).toHaveTextContent('Custom');
    });
    const last = onPaletteChange.mock.calls.at(-1)?.[0];
    expect(last.every((s: { name: string }) => s.name === 'Custom')).toBe(true);
  });

  it('keeps prior swatches and shows muted inline error on DomainError', () => {
    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={3}
        defaultHarmony="analogous"
      />,
    );
    const before = screen
      .getAllByTestId('swatch-hex')
      .map((el) => el.textContent);
    expect(before).toHaveLength(3);

    vi.mocked(generatePalette).mockImplementation(() => {
      throw new DomainError('Unknown harmony mode: nope');
    });

    clickHarmony('Complementary');

    expect(screen.getAllByTestId('swatch')).toHaveLength(3);
    expect(
      screen.getAllByTestId('swatch-hex').map((el) => el.textContent),
    ).toEqual(before);
    expect(screen.getByTestId('palette-generation-error')).toHaveTextContent(
      /Unknown harmony mode/,
    );
  });

  it('exposes size 2–5 and three harmony modes without auth', () => {
    render(<ColorPalette />);
    for (const n of [2, 3, 4, 5]) {
      expect(screen.getByRole('radio', { name: String(n) })).toBeInTheDocument();
    }
    expect(screen.getByRole('radio', { name: 'Complementary' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Analogous' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Triadic' })).toBeInTheDocument();
    expect(screen.queryByText(/login|sign in|auth/i)).not.toBeInTheDocument();
  });
});

describe('ColorPalette copy hex + toast', () => {
  function mockClipboard(
    writeText: ClipboardPort['writeText'] = async () => {},
  ): ClipboardPort {
    return { writeText: vi.fn(writeText) };
  }

  it('shows success toast after copy with exact displayed hex', async () => {
    const writes: string[] = [];
    const clipboard = mockClipboard(async (text) => {
      writes.push(text);
    });
    const onCopy = vi.fn();

    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={2}
        clipboard={clipboard}
        onCopy={onCopy}
      />,
    );

    const firstHex =
      screen.getAllByTestId('swatch-hex')[0].textContent?.trim() ?? '';
    expect(firstHex).toMatch(HEX_RRGGBB);

    fireEvent.click(screen.getAllByTestId('copy-hex')[0]);

    await waitFor(() => {
      expect(screen.getByTestId('toast')).toHaveTextContent(`Copied ${firstHex}`);
    });
    expect(screen.getByTestId('toast')).toHaveAttribute('data-variant', 'success');
    expect(writes).toEqual([firstHex]);
    expect(clipboard.writeText).toHaveBeenCalledWith(firstHex);
    expect(onCopy).toHaveBeenCalledWith(firstHex);
    expect(screen.getAllByTestId('swatch-hex')[0]).toHaveTextContent(firstHex);
  });

  it('shows error toast when clipboard rejects and hex remains visible', async () => {
    const clipboard = mockClipboard(async () => {
      throw new Error('Permission denied');
    });
    const onCopy = vi.fn();

    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={2}
        clipboard={clipboard}
        onCopy={onCopy}
      />,
    );

    const hexesBefore = screen
      .getAllByTestId('swatch-hex')
      .map((el) => el.textContent?.trim());

    fireEvent.click(screen.getAllByTestId('copy-hex')[0]);

    await waitFor(() => {
      expect(screen.getByTestId('toast')).toHaveTextContent(
        'Could not copy to clipboard',
      );
    });
    expect(screen.getByTestId('toast')).toHaveAttribute('data-variant', 'error');
    expect(onCopy).not.toHaveBeenCalled();
    expect(
      screen.getAllByTestId('swatch-hex').map((el) => el.textContent?.trim()),
    ).toEqual(hexesBefore);
    expect(screen.getByTestId('color-palette')).toBeInTheDocument();
  });

  it('repeating copy on the same swatch still works', async () => {
    const writes: string[] = [];
    const clipboard = mockClipboard(async (text) => {
      writes.push(text);
    });

    render(
      <ColorPalette
        defaultHex="#AABBCC"
        defaultSize={2}
        clipboard={clipboard}
      />,
    );

    const firstHex =
      screen.getAllByTestId('swatch-hex')[0].textContent?.trim() ?? '';
    const copyBtn = screen.getAllByTestId('copy-hex')[0];

    fireEvent.click(copyBtn);
    await waitFor(() => {
      expect(screen.getByTestId('toast')).toHaveTextContent(`Copied ${firstHex}`);
    });

    fireEvent.click(copyBtn);
    await waitFor(() => {
      expect(writes).toEqual([firstHex, firstHex]);
    });
    expect(screen.getByTestId('toast')).toHaveTextContent(`Copied ${firstHex}`);
  });

  it('exposes copy controls per swatch without login', () => {
    render(
      <ColorPalette defaultHex="#FF0000" defaultSize={3} clipboard={mockClipboard()} />,
    );
    expect(screen.getAllByTestId('copy-hex')).toHaveLength(3);
    expect(screen.queryByText(/login|sign in|auth/i)).not.toBeInTheDocument();
  });

  it('dismisses toast after ~2s', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const clipboard = mockClipboard(async () => {});

    render(
      <ColorPalette
        defaultHex="#FF0000"
        defaultSize={2}
        clipboard={clipboard}
      />,
    );

    fireEvent.click(screen.getAllByTestId('copy-hex')[0]);
    await waitFor(() => {
      expect(screen.getByTestId('toast')).toBeInTheDocument();
    });

    await vi.advanceTimersByTimeAsync(2000);
    await waitFor(() => {
      expect(screen.queryByTestId('toast')).not.toBeInTheDocument();
    });

    vi.useRealTimers();
  });
});
