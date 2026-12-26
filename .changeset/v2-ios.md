---
'@nathan115210/ios': minor
---

- `EasyButtonStyle.colors(for:)` returns a `Colors` struct (adds `borderPressed`); property access is unchanged, tuple
  destructuring is not.
- `fullWidth` fills the available width.
- New `EasyUIIcons` library.
- `EasyButton` draws its loading spinner in the label color, so it is visible on filled variants.
- `EasyButton` wraps long labels and is at most 343pt wide unless `fullWidth`; a loading button shows no pressed state.
- **Breaking**: `EasyCardSurface.interactive` is gone. Pass an action instead: `EasyCard(action: open) { … }`.
- `EasyCard` sets the default text color, and a disabled card has no shadow.
- `EasyTextField` announces a new error, keeps the hint and error readable without VoiceOver hints, focuses when any part
  of its box is tapped, keeps the error border while focused, and takes `requiredLabel` / `errorLabel`.
- `*Inverted` / `*Fixed` colors are marked deprecated.
