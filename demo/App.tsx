import { ColorPalette } from '../src';

export function App() {
  return (
    <div style={{ minHeight: '100vh', background: '#FAFAFA', padding: 32 }}>
      <ColorPalette defaultHex="#336699" />
    </div>
  );
}
