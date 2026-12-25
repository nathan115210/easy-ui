/**
 * Writes dist/styles.css with explicit cascade layers:
 *   @layer easy.reset, easy.tokens, easy.components, easy.utilities;
 * Later layers win, so utilities beat component defaults, and any unlayered app CSS beats all of Easy Design System —
 * consumers never need specificity hacks. (Bundler CSS order follows the module graph, so it cannot be relied on.)
 */
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8').trim();

export const LAYERS = ['easy.reset', 'easy.tokens', 'easy.components', 'easy.utilities'];

const parts = [
  ['easy.reset', 'base', join(root, 'src/styles/base.css')],
  ['easy.tokens', '@easy-ui/tokens', require.resolve('@easy-ui/tokens/web/tokens.css')],
  ['easy.components', 'grid', join(root, 'src/styles/grid.css')],
  ['easy.components', 'components', join(root, 'dist/components.css')],
  ['easy.utilities', 'utilities', join(root, 'src/styles/utilities.css')],
];

const indent = (text) => text.replace(/^(?=.)/gm, '  ');
const css = parts
  .map(([layer, name, file]) => `/* ── ${name} ── */\n@layer ${layer} {\n${indent(read(file))}\n}`)
  .join('\n\n');
writeFileSync(
  join(root, 'dist/styles.css'),
  `/* @easy-ui/web/styles.css */\n@layer ${LAYERS.join(', ')};\n\n${css}\n`,
);
rmSync(join(root, 'dist/components.css'));
console.log(`@easy-ui/web: dist/styles.css (${(css.length / 1024).toFixed(1)} kB)`);
