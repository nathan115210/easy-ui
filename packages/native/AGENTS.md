# AGENTS.md — `@easy-ui/native`

Scope: React Native components for Expo and bare React Native ≥ 0.79. Read the root `AGENTS.md` first.

## Non-negotiables

- **Pure JS/TS only.** No dependency with native code (no JSI/TurboModules/pods/gradle steps), so every Expo and bare
  app works without a native rebuild. Icons that need `react-native-svg` live in `@easy-ui/icons/native` as an
  optional peer — never import them here.
- Styles: `StyleSheet.create` inside a factory `(theme) => styles`, memoized per theme via `useStyles(factory)`.
- Colors only from `useTheme().color.*` — ESLint forbids hex/rgb/hsl literals in `src/components/**`.
- Variant arrays/types are re-exported from `@easy-ui/core` so web, native and SwiftUI stay identical.
- Imports are extensionless (Metro/bundler resolution); `check:exports` therefore ignores attw's node16-only
  `internal-resolution-error` rule. Node never loads this package directly.

## Accessibility

- `accessibilityRole`, `accessibilityState` (`disabled`, `busy`), `accessibilityLabel`, `accessibilityHint`.
- Minimum 44×44pt touch target (`hitSlop` when the visual is smaller). Fonts scale (`allowFontScaling` default).
- Reduce Motion: `useReducedMotion()` from `src/theme`.

## Tests (Jest 30 + RNTL 14)

- `render`, `fireEvent.*`, `unmount` return Promises — always `await` (`renderWithTheme` in `src/test-utils.tsx`).
- Assert semantic tokens with `toHaveStyle({ color: lightTheme.color.text.* })` in Light **and** Dark.
- Jest config must keep the `.pnpm/<dir>/node_modules/` prefix in `transformIgnorePatterns`.

```bash
pnpm --filter @easy-ui/native test && pnpm --filter @easy-ui/native typecheck
pnpm --filter @easy-ui/dev-tools check:api-parity
```
