# AGENTS.md — `@nathan115210/native`

Scope: React Native components for Expo and bare React Native ≥ 0.79. Read the root `AGENTS.md` first.

Everything for React Native is in this folder: components in `src/`, Storybook in `.storybook/` and `stories/`. Do not
edit `platforms/web/` or `platforms/ios/` for a React Native task; components need no counterpart there.

## Non-negotiables

- **Pure JS/TS only.** No dependency with native code (no JSI/TurboModules/pods/gradle steps), so every Expo and bare
  app works without a native rebuild. Icons that need `react-native-svg` live in `@nathan115210/icons/native` as an
  optional peer — never import them here.
- Styles: `StyleSheet.create` inside a module-level factory `(theme) => styles`; `useStyles(factory)` runs it once per theme.
- Colors only from `useTheme().color.*` — ESLint forbids hex/rgb/hsl literals in `src/components/**`.
- Variant arrays and types are defined in the component's `.types.ts`.
- Imports are extensionless (Metro/bundler resolution); `check:exports` therefore ignores attw's node16-only
  `internal-resolution-error` rule. Node never loads this package directly.

## Accessibility

- `accessibilityRole`, `accessibilityState` (`disabled`, `busy`), `accessibilityLabel`, `accessibilityHint`.
- Minimum 44×44pt touch target (`hitSlop` when the visual is smaller). Fonts scale (`allowFontScaling` default).
- Reduce Motion: `useReducedMotion()` from `src/theme`; `ThemeProvider` reads the setting.
- A loading control stays enabled natively and ignores presses, so it keeps keyboard focus.
- Assistive words ("required", "Error") are props with English defaults, so apps can translate them.

## Stories

`stories/<Name>.stories.tsx`, drawn by `react-native-web`. It approximates iOS and Android; check
platform details in an Expo app.

## Tests (Jest 30 + RNTL 14)

- `render`, `fireEvent.*`, `unmount` return Promises — always `await` (`renderWithTheme` in `src/test-utils.tsx`).
- Assert semantic tokens with `toHaveStyle({ color: lightTheme.color.text.* })` in Light **and** Dark.
- Jest config must keep the `.pnpm/<dir>/node_modules/` prefix in `transformIgnorePatterns`.

## Commands (run in `platforms/react-native/`)

```bash
pnpm dev                   # Storybook on :6016
pnpm gen:component <Name>  # React Native files and a story only
pnpm check                 # lint, types, Jest, exports, Storybook build, a11y, interactions
pnpm changeset             # pick @nathan115210/native only
```
