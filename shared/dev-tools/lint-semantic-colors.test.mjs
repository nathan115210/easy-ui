/**
 * Proves the semantic-color guardrails actually fire:
 *   - Stylelint on platforms/web/src/components/**\/*.css (hex, rgb/hsl, named colors, !important, Tier 1 vars)
 *   - ESLint on platforms/react-native/src/components/** (raw color literals)
 * Run: node --test shared/dev-tools/lint-semantic-colors.test.mjs
 */
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import stylelint from 'stylelint';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const COMPONENT_CSS = join(repo, 'platforms/web/src/components/Fixture/Fixture.module.css');
const GLOBAL_CSS = join(repo, 'platforms/web/src/styles/fixture.css');
const NATIVE_COMPONENT = join(repo, 'platforms/react-native/src/components/Fixture/Fixture.tsx');
const NATIVE_THEME = join(repo, 'platforms/react-native/src/theme/fixture.ts');

async function lintCss(code, codeFilename = COMPONENT_CSS) {
  const { results } = await stylelint.lint({
    code,
    codeFilename,
    configFile: join(repo, 'stylelint.config.mjs'),
  });
  return results[0].warnings.map((w) => w.rule);
}

const eslint = new ESLint({ cwd: repo });
async function lintTs(code, filePath = NATIVE_COMPONENT) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.map((m) => m.ruleId);
}

describe('stylelint: component CSS may only use semantic tokens', () => {
  it('accepts Tier 2 semantic custom properties', async () => {
    const rules = await lintCss(`.root {
  color: var(--easy-color-text-default);
  background-color: var(--easy-color-background-brand);
  border: var(--easy-size-border-width-default) solid var(--easy-color-border-default);
  box-shadow: var(--easy-elevation-md);
  background-image: var(--easy-gradient-accent);
}
`);
    assert.deepEqual(rules, []);
  });

  const rejected = [
    ['hex colors', '.root {\n  color: #005e9e;\n}\n', 'color-no-hex'],
    ['rgb()', '.root {\n  color: rgb(0 94 158);\n}\n', 'function-disallowed-list'],
    [
      'hsl()',
      '.root {\n  background-color: hsl(204deg 100% 31%);\n}\n',
      'function-disallowed-list',
    ],
    ['named colors', '.root {\n  color: red;\n}\n', 'color-named'],
    [
      '!important',
      '.root {\n  color: var(--easy-color-text-default) !important;\n}\n',
      'declaration-no-important',
    ],
    [
      'Tier 1 palette vars',
      '.root {\n  color: var(--easy-palette-brand-40);\n}\n',
      'easy/semantic-color-only',
    ],
    [
      'non-color tokens in color properties',
      '.root {\n  color: var(--easy-space-m);\n}\n',
      'easy/semantic-color-only',
    ],
    [
      'foreign custom properties',
      '.root {\n  background: var(--easy-brand-primary);\n}\n',
      'easy/semantic-color-only',
    ],
    [
      'Tier 3 vars that alias Tier 1 palette',
      '.root {\n  --easy-chip-bg: var(--easy-palette-brand-40);\n\n  background-color: var(--easy-chip-bg);\n}\n',
      'easy/semantic-color-only',
    ],
    [
      'Tier 3 vars declared in another file',
      '.root {\n  color: var(--easy-chip-fg);\n}\n',
      'easy/semantic-color-only',
    ],
  ];

  it('accepts Tier 3 component vars that resolve to Tier 2 tokens', async () => {
    const rules = await lintCss(`.root {
  --easy-chip-bg: var(--easy-color-background-brand);
  --easy-chip-bg-hover: var(--easy-chip-bg);
  --easy-chip-shadow: var(--easy-elevation-md);

  background-color: var(--easy-chip-bg-hover);
  box-shadow: var(--easy-chip-shadow);
}

.danger {
  --easy-chip-bg: var(--easy-color-background-alert-bold);
}
`);
    assert.deepEqual(rules, []);
  });

  for (const [label, code, rule] of rejected) {
    it(`rejects ${label}`, async () => {
      assert.ok((await lintCss(code)).includes(rule), `expected ${rule}`);
    });
  }

  it('does not apply the component-only rules to global styles', async () => {
    const rules = await lintCss(
      '.easy-sr-only {\n  color: var(--easy-color-text-default) !important;\n}\n',
      GLOBAL_CSS,
    );
    assert.deepEqual(rules, []);
  });
});

describe('eslint: native components may not use raw color literals', () => {
  it('accepts theme tokens', async () => {
    const rules = await lintTs(
      'export const style = (theme: { color: { text: { default: string } } }) => ({ color: theme.color.text.default });\n',
    );
    assert.deepEqual(rules, []);
  });

  for (const literal of [
    "'#005E9E'",
    "'#fff'",
    "'rgba(0, 0, 0, 0.5)'",
    "'hsl(204, 100%, 31%)'",
    '`#005E9E`',
  ]) {
    it(`rejects ${literal}`, async () => {
      const rules = await lintTs(`export const style = { color: ${literal} };\n`);
      assert.ok(
        rules.includes('no-restricted-syntax'),
        `expected no-restricted-syntax, got ${rules}`,
      );
    });
  }

  it('allows literals outside components (theme plumbing)', async () => {
    assert.deepEqual(await lintTs("export const fallback = '#FFFFFF';\n", NATIVE_THEME), []);
  });
});
