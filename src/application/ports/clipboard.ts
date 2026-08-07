/**
 * Port for writing text to the system clipboard.
 * Application depends on this abstraction; infrastructure provides adapters.
 */
export interface ClipboardPort {
  writeText(text: string): Promise<void>;
}
