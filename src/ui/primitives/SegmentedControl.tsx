import {
  useCallback,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

export type SegmentedControlOption = {
  value: string;
  label: string;
};

export type SegmentedControlProps = {
  options: SegmentedControlOption[];
  value: string;
  onChange: (value: string) => void;
  'aria-label'?: string;
  className?: string;
};

const SELECTED_BG = '#0D9488';
const SELECTED_TEXT = '#FFFFFF';
const UNSELECTED_BG = '#FFFFFF';
const UNSELECTED_TEXT = '#212121';
const BORDER = '#E0E0E0';
const BASE_SPACING = 8;
const MIN_SEGMENT_HEIGHT = 32;

const rootStyle: CSSProperties = {
  display: 'flex',
  width: '100%',
  border: `1px solid ${BORDER}`,
  borderColor: BORDER,
  borderRadius: BASE_SPACING,
  overflow: 'hidden',
  boxSizing: 'border-box',
};

function segmentStyle(selected: boolean, isLast: boolean): CSSProperties {
  return {
    flex: 1,
    minHeight: MIN_SEGMENT_HEIGHT,
    padding: BASE_SPACING,
    margin: 0,
    border: 'none',
    borderRight: isLast ? 'none' : `1px solid ${BORDER}`,
    borderRadius: 0,
    backgroundColor: selected ? SELECTED_BG : UNSELECTED_BG,
    color: selected ? SELECTED_TEXT : UNSELECTED_TEXT,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: selected ? 600 : 400,
    lineHeight: 1.2,
    outlineOffset: 2,
  };
}

export function SegmentedControl({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
  className,
}: SegmentedControlProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectAt = useCallback(
    (index: number) => {
      const option = options[index];
      if (!option) return;
      onChange(option.value);
      buttonRefs.current[index]?.focus();
    },
    [onChange, options],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      const { key } = event;
      if (key === 'ArrowRight' || key === 'ArrowDown') {
        event.preventDefault();
        selectAt((index + 1) % options.length);
        return;
      }
      if (key === 'ArrowLeft' || key === 'ArrowUp') {
        event.preventDefault();
        selectAt((index - 1 + options.length) % options.length);
        return;
      }
      if (key === 'Home') {
        event.preventDefault();
        selectAt(0);
        return;
      }
      if (key === 'End') {
        event.preventDefault();
        selectAt(options.length - 1);
        return;
      }
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        selectAt(index);
      }
    },
    [options.length, selectAt],
  );

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={['segmented-control', className].filter(Boolean).join(' ')}
      style={rootStyle}
      data-testid="segmented-control"
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        const isLast = index === options.length - 1;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={0}
            style={segmentStyle(selected, isLast)}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
