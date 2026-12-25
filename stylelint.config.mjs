/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  plugins: ['./packages/dev-tools/stylelint-plugin-semantic-colors.mjs'],
  rules: {
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-{1,2}[a-z0-9]+)*$',
      {
        message:
          'Use kebab-case class names (CSS Module keys are accessed as styles["kebab-name"]).',
      },
    ],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
    'custom-property-pattern': [
      '^easy-[a-z0-9-]+$',
      { message: 'Custom properties must use the easy- prefix.' },
    ],
    'media-feature-range-notation': null,
  },
  overrides: [
    {
      // Component styles may only consume Tier 2 semantic tokens.
      files: ['packages/web/src/components/**/*.css'],
      rules: {
        'color-no-hex': true,
        'color-named': 'never',
        'function-disallowed-list': [
          'rgb',
          'rgba',
          'hsl',
          'hsla',
          'hwb',
          'lab',
          'lch',
          'oklab',
          'oklch',
          'color',
          'color-mix',
        ],
        'declaration-no-important': true,
        'easy/semantic-color-only': true,
      },
    },
  ],
};
