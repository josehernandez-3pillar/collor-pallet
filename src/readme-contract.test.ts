import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const pkg = JSON.parse(
  readFileSync(join(root, 'package.json'), 'utf8'),
) as Record<string, unknown>;

/** Patterns that indicate credentials or secrets in consumer-facing docs/metadata. */
const SECRET_PATTERNS: RegExp[] = [
  /api[_-]?key\s*[:=]/i,
  /secret[_-]?key\s*[:=]/i,
  /access[_-]?token\s*[:=]/i,
  /auth[_-]?token\s*[:=]/i,
  /bearer\s+[a-z0-9._-]+/i,
  /password\s*[:=]\s*['"]?[^'"\s]+/i,
  /private[_-]?key\s*[:=]/i,
  /npm[_-]?token\s*[:=]/i,
  /-----BEGIN (RSA |OPENSSH )?PRIVATE KEY-----/,
];

function assertNoSecrets(text: string, label: string): void {
  for (const pattern of SECRET_PATTERNS) {
    expect(text, `${label} must not match ${pattern}`).not.toMatch(pattern);
  }
}

describe('README consumer contract', () => {
  it('includes required section headings', () => {
    const required = [
      'Overview',
      'Install',
      'Peer dependencies',
      'Demo',
      'Usage',
      'Props',
      'Scripts',
      'License',
    ];
    for (const heading of required) {
      expect(readme, `missing section: ${heading}`).toMatch(
        new RegExp(`^#+\\s+${heading}\\b`, 'm'),
      );
    }
  });

  it('documents Demo via npm run dev', () => {
    expect(readme).toMatch(/npm run dev/);
  });

  it('includes a usage example importing ColorPalette', () => {
    expect(readme).toMatch(/import\s*\{[^}]*\bColorPalette\b[^}]*\}/);
  });

  it('documents the main ColorPalette props', () => {
    for (const prop of [
      'defaultHex',
      'defaultSize',
      'defaultHarmony',
      'onPaletteChange',
      'onCopy',
    ]) {
      expect(readme, `missing prop: ${prop}`).toContain(prop);
    }
  });

  it('documents prop defaults (#ff0000, 5, analogous)', () => {
    expect(readme).toMatch(/#ff0000/i);
    expect(readme).toMatch(/\b5\b/);
    expect(readme).toMatch(/\banalogous\b/);
  });

  it('explains React must be provided by the host as a peer', () => {
    expect(readme).toMatch(/peer/i);
    expect(readme).toMatch(/React/i);
    expect(readme).toMatch(/host/i);
  });

  it('contains no credentials or secrets', () => {
    assertNoSecrets(readme, 'README.md');
  });

  it('package.json (read-only) contains no credentials or secrets', () => {
    assertNoSecrets(JSON.stringify(pkg), 'package.json');
    const forbiddenKeys = [
      'token',
      'password',
      'secret',
      'apiKey',
      'api_key',
      'credentials',
      'privateKey',
      'private_key',
      'npmToken',
      'npm_token',
    ];
    const walk = (value: unknown, path = ''): void => {
      if (value === null || typeof value !== 'object') return;
      if (Array.isArray(value)) {
        value.forEach((item, i) => walk(item, `${path}[${i}]`));
        return;
      }
      for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        const keyLower = key.toLowerCase();
        expect(
          forbiddenKeys.some((k) => keyLower === k.toLowerCase()),
          `package.json must not have secret field: ${path}.${key}`,
        ).toBe(false);
        walk(child, path ? `${path}.${key}` : key);
      }
    };
    walk(pkg);
  });
});
