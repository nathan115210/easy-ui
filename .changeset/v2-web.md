---
'@easy-ui/web': minor
---

v2 architecture.

- `styles.css` uses cascade layers (`easy.reset`, `easy.tokens`, `easy.components`, `easy.utilities`): any unlayered
  app CSS now overrides Easy Design System without `!important`.
- `Button` and interactive `Card` accept `asChild` (render your router link with Easy styling).
- Tier 3 variables `--easy-button-*` and `--easy-card-*`; Display text is fluid (`clamp()`); container-query helpers
  (`.easy-cq`, `.easy-grid--auto`, `.easy-col-cq-*`).
- `Button fullWidth` now fills its container (the 343px cap applies to intrinsic buttons only).
- Destructive hover darkens the fill (`alert-bold-hover`) instead of adding a shadow.
- `.d.ts` files resolve under `moduleResolution: node16/nodenext`.
- Variant arrays and assistive labels are part of this package; `@easy-ui/core` is removed.
