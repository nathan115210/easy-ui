// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import shared from './lint/base.mjs';

/** Raw color literals are forbidden in native components: use theme tokens instead. */
const RAW_COLOR = '/^\\s*(#[0-9a-fA-F]{3,8}|(rgb|rgba|hsl|hsla|hwb)\\s*\\()/';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      'platforms/ios/**/.build/**',
      '**/storybook-static/**',
      '**/test-results/**',
      '**/playwright-report/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...shared,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // jscodeshift transforms and their CLI are CommonJS (package "type": "commonjs").
    files: ['shared/codemod/{bin,transforms}/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node } },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['platforms/react-native/*.cjs'],
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node } },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['platforms/react-native/src/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `Literal[value=${RAW_COLOR}]`,
          message:
            'Raw color literals are forbidden in components. Use semantic tokens from useTheme().',
        },
        {
          selector: `TemplateElement[value.raw=${RAW_COLOR}]`,
          message:
            'Raw color literals are forbidden in components. Use semantic tokens from useTheme().',
        },
      ],
    },
  },
);
