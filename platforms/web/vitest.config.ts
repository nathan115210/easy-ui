import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { easyScopedName } from './scoped-name.ts';

export default defineConfig({
  plugins: [react()],
  css: { modules: { generateScopedName: easyScopedName } },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
    css: { include: [/\.module\.css$/], modules: { classNameStrategy: 'scoped' } },
  },
});
