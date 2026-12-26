---
'@nathan115210/tokens': minor
---

v2 architecture.

- New `text.on-*` / `icon.on-*` foregrounds for every filled surface (`on-brand`, `on-alert-bold`, `on-warning-bold`,
  `on-positive-bold`, `on-information-bold`, `on-neutral-bold`). `*-inverted` / `*-fixed` stay for compatibility;
  migrate with `node ~/dev/easy-ui/shared/codemod/bin/cli.js text-inverted-to-on src/`.
- New `text.info`, `icon.info` and `background.alert-bold-hover`; info surfaces use the accent (Glacier Teal) scale.
- `border.elevated` Dark is `grey-30`; `motion.easing.ease-in-out` is `cubic-bezier(0.65, 0, 0.35, 1)`.
- Build emits derived OKLCH metadata (`json/palette.json`, `semantic-colors.json`).
- `*-inverted` / `*-fixed` are marked deprecated in TypeScript and Swift.
- `tokens.css` declares each color once with `light-dark()`, which follows `color-scheme`. Browsers: Chrome 123, Safari
  17.5, Firefox 120 or later.
- The native theme has `fontWeight`, and reads `focus` from the tokens.
- `--easy-font-family-base` has `Inter Fallback` after `Inter`; `@nathan115210/web` declares that font.
