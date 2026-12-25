import { execFileSync } from 'node:child_process';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { easyScopedName } from './scoped-name';

const components = ['Button', 'TextField', 'Badge', 'Card', 'Divider'];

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
      entry: {
        index: 'src/index.ts',
        'labels/index': 'src/labels/index.ts',
        ...Object.fromEntries(
          components.map((c) => [`components/${c}/index`, `src/components/${c}/index.ts`]),
        ),
      },
      formats: ['es'],
      cssFileName: 'components',
    },
    cssCodeSplit: false,
    minify: false,
    sourcemap: true,
    emptyOutDir: true,
    rollupOptions: {
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^@easy-ui\/core($|\/)/,
        /^@easy-ui\/tokens($|\/)(?!.*\.css$)/,
      ],
      output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' },
    },
  },
});
