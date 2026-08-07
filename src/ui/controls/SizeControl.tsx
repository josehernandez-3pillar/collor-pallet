import { SegmentedControl } from '../primitives/SegmentedControl';

export type SizeOption = 2 | 3 | 4 | 5;

export type SizeControlProps = {
  value: SizeOption;
  onChange: (size: SizeOption) => void;
  className?: string;
};

const SIZE_OPTIONS: SizeOption[] = [2, 3, 4, 5];

function isSizeOption(n: number): n is SizeOption {
  return n === 2 || n === 3 || n === 4 || n === 5;
}

/**
 * Controlled palette-size selector — wraps SegmentedControl with sizes 2–5 only.
 * No auth; illegal sizes are never offered.
 */
export function SizeControl({ value, onChange, className }: SizeControlProps) {
  return (
    <SegmentedControl
      className={className}
      aria-label="Palette size"
      value={String(value)}
      options={SIZE_OPTIONS.map((n) => ({
        value: String(n),
        label: String(n),
      }))}
      onChange={(next) => {
        const parsed = Number(next);
        if (isSizeOption(parsed)) {
          onChange(parsed);
        }
      }}
    />
  );
}
