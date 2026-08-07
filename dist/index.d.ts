import * as react from 'react';

/**
 * Port for writing text to the system clipboard.
 * Application depends on this abstraction; infrastructure provides adapters.
 */
interface ClipboardPort {
    writeText(text: string): Promise<void>;
}

type Rgb = {
    r: number;
    g: number;
    b: number;
};
type Hsl = {
    h: number;
    s: number;
    l: number;
};
declare class Color {
    private readonly hex;
    private readonly rgb;
    private constructor();
    static fromHex(input: string): Color;
    toHex(): string;
    toRgb(): Rgb;
    toHsl(): Hsl;
    equals(other: Color): boolean;
}

/**
 * Harmony strategy contracts — mode ids + Strategy interface (01-patterns §3.1).
 * Pure TypeScript — no React/DOM imports.
 */

type HarmonyMode = 'complementary' | 'analogous' | 'triadic';

type SizeOption = 2 | 3 | 4 | 5;

type SwatchDto = {
    hex: string;
    name: string;
    index: number;
};
type ColorPaletteProps = {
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
declare function ColorPalette({ defaultHex, defaultSize, defaultHarmony, className, debug, onPaletteChange, onCopy, clipboard, }: ColorPaletteProps): react.JSX.Element;

/**
 * GeneratePalette use case — application facade over domain Color, PaletteSize, and harmony.
 * Validates inputs via value objects, then delegates to generateHarmony (registry only; no mode if/else).
 * Pure TypeScript — no React/DOM imports.
 */

/**
 * Generate a harmony palette from a base hex, mode, and size.
 * Propagates DomainError / VO throws — does not catch or swallow.
 */
declare function generatePalette(baseHex: string, mode: HarmonyMode, sizeValue: number): Color[];

/**
 * Application use case: hex string → nearest CSS/common color name.
 * Thin composition of Color.fromHex + nearestName (domain).
 */
declare function resolveColorName(hex: string): string;

export { ColorPalette, type ColorPaletteProps, type HarmonyMode, type SwatchDto, generatePalette, resolveColorName };
