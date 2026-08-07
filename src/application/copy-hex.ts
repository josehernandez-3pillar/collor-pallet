/**
 * CopyHex use case — writes color.toHex() via ClipboardPort.
 * Application layer: depends on ports + domain only (never navigator).
 */

import type { Color } from '../domain/color';
import type { ClipboardPort } from './ports/clipboard';

/**
 * Place the color's exact `#RRGGBB` hex on the clipboard through the port.
 * Propagates port rejections — does not catch or swallow.
 */
export async function copyHex(
  color: Color,
  clipboard: ClipboardPort,
): Promise<void> {
  await clipboard.writeText(color.toHex());
}
