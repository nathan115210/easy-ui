/**
 * Writes a minified dist/styles.css with explicit cascade layers:
 *   @layer easy.reset, easy.tokens, easy.components, easy.utilities;
 * Later layers win, so utilities beat component defaults, and any unlayered app CSS beats all of Easy Design System —
 * consumers never need specificity hacks. (Bundler CSS order follows the module graph, so it cannot be relied on.)
 */
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'lightningcss';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

export const LAYERS = ['easy.reset', 'easy.tokens', 'easy.components', 'easy.utilities'];

const parts = [
  ['easy.reset', join(root, 'src/styles/base.css')],
  ['easy.tokens', require.resolve('@nathan115210/tokens/web/tokens.css')],
  ['easy.components', join(root, 'src/styles/grid.css')],
  ['easy.components', join(root, 'dist/components.css')],
  ['easy.utilities', join(root, 'src/styles/utilities.css')],
];

const css = parts
  .map(([layer, file]) => `@layer ${layer} {\n${readFileSync(file, 'utf8')}\n}`)
  .join('\n');
const { code } = transform({
  filename: 'styles.css',
  code: Buffer.from(`@layer ${LAYERS.join(', ')};\n${css}`),
  minify: true,
});
writeFileSync(join(root, 'dist/styles.css'), code);
rmSync(join(root, 'dist/components.css'));
console.log(`@nathan115210/web: dist/styles.css (${(code.length / 1024).toFixed(1)} kB)`);
