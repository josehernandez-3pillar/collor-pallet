import type { HarmonyMode } from '../../domain/harmony';
import { SegmentedControl } from '../primitives/SegmentedControl';

export type HarmonyControlProps = {
  value: HarmonyMode;
  onChange: (mode: HarmonyMode) => void;
  className?: string;
};

const HARMONY_OPTIONS: { value: HarmonyMode; label: string }[] = [
  { value: 'complementary', label: 'Complementary' },
  { value: 'analogous', label: 'Analogous' },
  { value: 'triadic', label: 'Triadic' },
];

function isHarmonyMode(value: string): value is HarmonyMode {
  return (
    value === 'complementary' ||
    value === 'analogous' ||
    value === 'triadic'
  );
}

/**
 * Controlled harmony-mode selector — wraps SegmentedControl with domain HarmonyMode.
 * Human labels only; no harmony math; no auth; illegal modes never offered.
 */
export function HarmonyControl({
  value,
  onChange,
  className,
}: HarmonyControlProps) {
  return (
    <SegmentedControl
      className={className}
      aria-label="Harmony mode"
      value={value}
      options={HARMONY_OPTIONS}
      onChange={(next) => {
        if (isHarmonyMode(next)) {
          onChange(next);
        }
      }}
    />
  );
}
