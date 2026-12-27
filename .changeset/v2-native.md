---
'@nathan115210/native': minor
---

Variant arrays are part of this package; `@easy-ui/core` is removed.

- `Button` wraps long labels, and keeps keyboard focus while loading.
- **Breaking**: `CardProps` is a union. `surface="interactive"` needs `onPress`; static cards reject `onPress` and
  `disabled`. Interactive cards now call `onFocus` and `onBlur`.
- `TextField` announces a new error on iOS and Android, keeps the error border while focused, takes `requiredLabel` /
  `errorLabel`, and no longer overrides your `accessibilityLabel`.
- `ThemeProvider` reads Reduce Motion once for the whole app; `useReducedMotion()` is false outside a provider.
- Styles are created once per theme instead of once per component instance.
