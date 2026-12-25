import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { applyTransform } = require('jscodeshift/dist/testUtils');
const transform = require('./transforms/text-inverted-to-on.js');

const fixture = (kind) =>
  readFileSync(join(here, '__testfixtures__', `text-inverted-to-on.${kind}.tsx`), 'utf8');

describe('text-inverted-to-on', () => {
  it('rewrites brand-inverted tokens in TS, RN theme access, strings and templates', () => {
    const output = applyTransform(
      transform,
      {},
      { source: fixture('input'), path: 'Banner.tsx' },
      { parser: 'tsx' },
    );
    expect(output).toBe(fixture('output').trim());
  });

  it('is idempotent: already-migrated code is left untouched', () => {
    // applyTransform returns '' when the transform reports "no change" (undefined).
    const twice = applyTransform(
      transform,
      {},
      { source: fixture('output'), path: 'Banner.tsx' },
      { parser: 'tsx' },
    );
    expect(twice).toBe('');
  });

  it('reports ambiguous default-inverted usages instead of guessing', () => {
    const reports = [];
    transform(
      { source: fixture('input'), path: 'Banner.tsx' },
      {
        jscodeshift: require('jscodeshift').withParser('tsx'),
        report: (m) => reports.push(m),
        stats: () => {},
      },
    );
    expect(reports).toHaveLength(1);
    expect(reports[0]).toMatch(/Banner\.tsx:\d+: "\*-default-inverted\/fixed" left unchanged/);
  });

  it('CLI updates stylesheets and code in place', () => {
    const dir = mkdtempSync(join(tmpdir(), 'easy-codemod-'));
    try {
      writeFileSync(
        join(dir, 'a.css'),
        '.promo { color: var(--easy-color-text-brand-inverted); }\n',
      );
      writeFileSync(join(dir, 'b.ts'), 'export const c = theme.color.icon.brandInverted;\n');
      const run = spawnSync(
        process.execPath,
        [join(here, 'bin/cli.js'), 'text-inverted-to-on', dir],
        {
          encoding: 'utf8',
        },
      );
      expect(run.status, run.stderr).toBe(0);
      expect(readFileSync(join(dir, 'a.css'), 'utf8')).toContain('var(--easy-color-text-on-brand)');
      expect(readFileSync(join(dir, 'b.ts'), 'utf8')).toContain('theme.color.icon.onBrand');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
