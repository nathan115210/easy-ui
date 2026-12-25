---
'@easy-ui/tokens': minor
'@easy-ui/core': minor
'@easy-ui/web': minor
'@easy-ui/native': minor
'@easy-ui/icons': minor
'@easy-ui/codemod': minor
---

v2 architecture upgrade.

**Tokens**

- New `text.on-*` / `icon.on-*` foregrounds for every filled surface (`on-brand`, `on-alert-bold`, `on-warning-bold`,
  `on-positive-bold`, `on-information-bold`, `on-neutral-bold`). `*-inverted` / `*-fixed` stay for compatibility;
  migrate with `npx @easy-ui/codemod text-inverted-to-on src/`.
- New `text.info`, `icon.info` and `background.alert-bold-hover`; info surfaces use the accent (Glacier Teal) scale.
- `border.elevated` Dark is `grey-30`; `motion.easing.ease-in-out` is `cubic-bezier(0.65, 0, 0.35, 1)`.
- Build emits derived OKLCH metadata (`json/palette.json`, `semantic-colors.json`).

**Web**

- `styles.css` uses cascade layers (`easy.reset`, `easy.tokens`, `easy.components`, `easy.utilities`): any unlayered
  app CSS now overrides Easy Design System without `!important`.
- `Button` and interactive `Card` accept `asChild` (render your router link with Easy styling).
- Tier 3 variables `--easy-button-*` and `--easy-card-*`; Display text is fluid (`clamp()`); container-query helpers
  (`.easy-cq`, `.easy-grid--auto`, `.easy-col-cq-*`).
- `Button fullWidth` now fills its container (the 343px cap applies to intrinsic buttons only).
- Destructive hover darkens the fill (`alert-bold-hover`) instead of adding a shadow.
- `.d.ts` files resolve under `moduleResolution: node16/nodenext`.

**Core / Icons**

- `@easy-ui/core`: shared variant arrays and assistive labels (`@easy-ui/web/labels` re-exports them).
- `@easy-ui/icons`: check, chevron-right, alert-circle, info, search, close for React, React Native
  (`react-native-svg` optional peer) and SwiftUI (`EasyUIIcons`).

**SwiftUI** (same tag, `easy-ui-swift` mirror): `EasyButtonStyle.colors(for:)` returns a `Colors` struct (adds
`borderPressed`); the same field names as before, so property access is unchanged but tuple destructuring is not.
`fullWidth` fills the available width. New `EasyUIIcons` library.
