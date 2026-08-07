import { HexColorPicker } from 'react-colorful';

export type ColorWheelBlockProps = {
  hex: string;
  onChange: (hex: string) => void;
};

export function ColorWheelBlock({ hex, onChange }: ColorWheelBlockProps) {
  return (
    <div data-testid="color-wheel-block">
      <HexColorPicker color={hex} onChange={onChange} />
    </div>
  );
}
