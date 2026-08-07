import { describe, it, expect } from 'vitest';
import { Color } from '../domain/color';
import type { ClipboardPort } from './ports/clipboard';
import { copyHex } from './copy-hex';

function createMockPort(): ClipboardPort & { writes: string[] } {
  const writes: string[] = [];
  return {
    writes,
    async writeText(text: string): Promise<void> {
      writes.push(text);
    },
  };
}

describe('copyHex', () => {
  it('copyHex writes hex via port', async () => {
    // Arrange
    const port = createMockPort();
    const color = Color.fromHex('#AABBCC');

    // Act
    await copyHex(color, port);

    // Assert
    expect(port.writes).toEqual(['#AABBCC']);
  });

  it('repeat copy overwrites clipboard with the same hex (idempotent)', async () => {
    // Arrange
    const port = createMockPort();
    const color = Color.fromHex('#AABBCC');

    // Act
    await copyHex(color, port);
    await copyHex(color, port);

    // Assert
    expect(port.writes).toEqual(['#AABBCC', '#AABBCC']);
  });

  it('rejects when the clipboard port fails (does not swallow)', async () => {
    // Arrange
    const error = new Error('Clipboard permission denied');
    const port: ClipboardPort = {
      async writeText(): Promise<void> {
        throw error;
      },
    };
    const color = Color.fromHex('#336699');

    // Act / Assert
    await expect(copyHex(color, port)).rejects.toThrow(
      'Clipboard permission denied',
    );
  });

  it('writes exact color.toHex() value (#RRGGBB)', async () => {
    // Arrange
    const port = createMockPort();
    const color = Color.fromHex('#336699');

    // Act
    await copyHex(color, port);

    // Assert
    expect(port.writes).toEqual([color.toHex()]);
    expect(port.writes[0]).toMatch(/^#[0-9A-F]{6}$/);
  });
});
