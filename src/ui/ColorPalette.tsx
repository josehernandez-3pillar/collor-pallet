import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

import { copyHex } from '../application/copy-hex';
import { generatePalette } from '../application/generate-palette';
import type { ClipboardPort } from '../application/ports/clipboard';
import { resolveColorName } from '../application/resolve-color-name';
import { Color, DomainError } from '../domain/color';
import type { HarmonyMode } from '../domain/harmony';
import { browserClipboard } from '../infrastructure/clipboard-browser';
import { HarmonyControl } from './controls/HarmonyControl';
import { SizeControl, type SizeOption } from './controls/SizeControl';
import { ColorWheelBlock } from './ColorWheelBlock';
import { SwatchBar } from './SwatchBar';
import { Toast } from './Toast';

export type SwatchDto = { hex: string; name: string; index: number };

export type ColorPaletteProps = {
  defaultHex?: string;
  defaultSize?: SizeOption;
  defaultHarmony?: HarmonyMode;
  className?: string;
  debug?: boolean;
  onPaletteChange?: (swatches: SwatchDto[]) => void;
  onCopy?: (hex: string) => void;
  /** Override clipboard port (defaults to browserClipboard). Inject a mock in tests. */
  clipboard?: ClipboardPort;
};

const SAFE_DEFAULT_HEX = '#FF0000';
const DEFAULT_SIZE: SizeOption = 5;
const DEFAULT_HARMONY: HarmonyMode = 'analogous';
const TOAST_DISMISS_MS = 2000;

const card: CSSProperties = {
  background: '#FFFFFF',
  color: '#212121',
  padding: 32,
  borderRadius: 8,
  border: '1px solid #E0E0E0',
  maxWidth: 560,
  margin: '0 auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const hexReadout: CSSProperties = {
  color: '#212121',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  fontSize: 14,
  fontWeight: 500,
  margin: 0,
};

const controlsStack: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  width: '100%',
};

const mutedError: CSSProperties = {
  color: '#757575',
  fontSize: 14,
  margin: 0,
};

function initialColor(defaultHex?: string): Color {
  try {
    return Color.fromHex(defaultHex ?? SAFE_DEFAULT_HEX);
  } catch {
    return Color.fromHex(SAFE_DEFAULT_HEX);
  }
}

function coerceSize(value?: number): SizeOption {
  if (value === 2 || value === 3 || value === 4 || value === 5) {
    return value;
  }
  return DEFAULT_SIZE;
}

function coerceHarmony(value?: string): HarmonyMode {
  if (
    value === 'complementary' ||
    value === 'analogous' ||
    value === 'triadic'
  ) {
    return value;
  }
  return DEFAULT_HARMONY;
}

function nameForHex(hex: string): string {
  try {
    const name = resolveColorName(hex);
    return name.trim().length > 0 ? name : 'Custom';
  } catch {
    return 'Custom';
  }
}

export function ColorPalette({
  defaultHex,
  defaultSize,
  defaultHarmony,
  className,
  debug,
  onPaletteChange,
  onCopy,
  clipboard = browserClipboard,
}: ColorPaletteProps) {
  const [base, setBase] = useState(() => initialColor(defaultHex));
  const [size, setSize] = useState<SizeOption>(() => coerceSize(defaultSize));
  const [harmony, setHarmony] = useState<HarmonyMode>(() =>
    coerceHarmony(defaultHarmony),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<'success' | 'error'>(
    'success',
  );
  const lastGoodColorsRef = useRef<Color[]>([]);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hex = base.toHex();

  const { colors, generationError } = useMemo(() => {
    try {
      const next = generatePalette(base.toHex(), harmony, size);
      lastGoodColorsRef.current = next;
      return { colors: next, generationError: null as string | null };
    } catch (e) {
      if (e instanceof DomainError) {
        return {
          colors: lastGoodColorsRef.current,
          generationError: e.message,
        };
      }
      throw e;
    }
  }, [base, harmony, size]);

  const swatches = useMemo(
    () =>
      colors.map((c, index) => ({
        hex: c.toHex(),
        name: nameForHex(c.toHex()),
        index,
      })),
    [colors],
  );

  useEffect(() => {
    onPaletteChange?.(swatches);
  }, [swatches, onPaletteChange]);

  useEffect(() => {
    if (debug) {
      console.debug('[ColorPalette]', { mode: harmony, size, baseHex: hex });
    }
  }, [debug, harmony, size, hex]);

  useEffect(
    () => () => {
      if (toastTimerRef.current != null) {
        clearTimeout(toastTimerRef.current);
      }
    },
    [],
  );

  const showToast = useCallback(
    (message: string, variant: 'success' | 'error') => {
      if (toastTimerRef.current != null) {
        clearTimeout(toastTimerRef.current);
      }
      setToastMessage(message);
      setToastVariant(variant);
      toastTimerRef.current = setTimeout(() => {
        setToastMessage(null);
        toastTimerRef.current = null;
      }, TOAST_DISMISS_MS);
    },
    [],
  );

  const handleCopy = useCallback(
    async (swatchHex: string) => {
      try {
        await copyHex(Color.fromHex(swatchHex), clipboard);
        showToast(`Copied ${swatchHex}`, 'success');
        onCopy?.(swatchHex);
      } catch {
        showToast('Could not copy to clipboard', 'error');
      }
    },
    [clipboard, onCopy, showToast],
  );

  return (
    <section
      className={['color-palette', className].filter(Boolean).join(' ')}
      style={card}
      data-testid="color-palette"
    >
      <h1 style={{ color: '#0D9488', fontSize: 24, fontWeight: 600, margin: 0 }}>
        Color Palette
      </h1>
      <ColorWheelBlock
        hex={hex}
        onChange={(nextHex) => {
          try {
            setBase(Color.fromHex(nextHex));
          } catch {
            /* ignore invalid transient picker values */
          }
        }}
      />
      <p data-testid="base-hex" style={hexReadout}>
        {hex}
      </p>
      <div data-testid="palette-controls" style={controlsStack}>
        <SizeControl value={size} onChange={setSize} />
        <HarmonyControl value={harmony} onChange={setHarmony} />
      </div>
      {generationError ? (
        <p data-testid="palette-generation-error" style={mutedError}>
          {generationError}
        </p>
      ) : null}
      <SwatchBar items={swatches} onCopy={handleCopy} />
      <Toast message={toastMessage} variant={toastVariant} />
    </section>
  );
}
