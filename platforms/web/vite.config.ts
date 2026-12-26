import { execFileSync } from 'node:child_process';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import pkg from './package.json' with { type: 'json' };
import { easyScopedName } from './scoped-name.ts';

/** One entry per JS subpath: "./dist/components/Badge/index.js" is built from src/components/Badge/index.ts. */
const entry = Object.fromEntries(
  Object.values(pkg.exports)
    .flatMap((target) => (typeof target === 'string' ? [] : [target.default]))
    .map((file) => file.replace(/^\.\/dist\/|\.js$/g, ''))
    .map((name) => [name, `src/${name}.ts`]),
);

/** Assemble dist/styles.css after every build (including --watch rebuilds). */
function bundleStyles(): Plugin {
  return {
    name: 'easy-bundle-styles',
    apply: 'build',
    closeBundle() {
      execFileSync('node', ['scripts/bundle-css.mjs'], { stdio: 'inherit' });
    },
  };
}

export default defineConfig({
  // Vite 8 (Rolldown) preserves module-level 'use client' directives with preserveModules.
  plugins: [react(), bundleStyles()],
  css: { modules: { generateScopedName: easyScopedName } },
  build: {
    lib: {
      entry,
      formats: ['es'],
      cssFileName: 'components',
    },
    cssCodeSplit: false,
    minify: false,
    sourcemap: true,
    // A watch build writes no .d.ts files, so it must not delete the ones the last full build made.
    emptyOutDir: !process.argv.includes('--watch'),
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@nathan115210\/tokens($|\/)(?!.*\.css$)/],
      output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' },
    },
  },
});
