import type { ClipboardPort } from '../application/ports/clipboard';

/**
 * Browser ClipboardPort adapter using the Clipboard API.
 * May reject in insecure contexts or when permission is denied —
 * callers must not swallow; UI catches and shows feedback.
 */
export const browserClipboard: ClipboardPort = {
  async writeText(text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
  },
};
