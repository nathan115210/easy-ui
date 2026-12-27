---
'@nathan115210/web': minor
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
- `Button` and `Badge` wrap long text instead of cutting it off or overflowing.
- `<Button asChild>` stops the child's own `onClick` while `disabled` or `loading`; a disabled link leaves the tab order.
- `TextField` announces a new error through a live region, and renders on the server (no `'use client'`).
- `Divider` and the loading spinner stay visible in Windows High Contrast.
- `styles.css` is minified and about a third smaller; the reduced-motion reset no longer uses `!important`.
- New `.easy-cv-auto` utility skips rendering of off-screen list items. `Inter Fallback` prevents layout shift.
- `asChild` works in server components when React passes the child as a lazy reference (an async child, or a large page).
- `asChild` rejects a fragment, ignores child props that are `undefined`, and keeps refs attached between renders.
- `resolveLocale` no longer accepts names such as `constructor`.
