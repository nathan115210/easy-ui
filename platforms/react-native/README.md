# @nathan115210/native

React Native components for Expo and bare React Native 0.79 or later. Pure JS/TS, so no native rebuild.

## Use

```tsx
import { Button, ThemeProvider } from '@nathan115210/native';

export const App = () => (
  <ThemeProvider mode="system">
    <Button variant="primary" onPress={save}>
      Save
    </Button>
  </ThemeProvider>
);
```

- **Dark mode**: `mode` is `system`, `light` or `dark`.
- **Custom styles**: `const theme = useTheme()`, then `theme.color.background.elevated`, `theme.space.l`.
- **Icons**: `import { CheckIcon } from '@nathan115210/icons/native'` (needs `react-native-svg`). Metro does not remove
  unused icons; import `'@nathan115210/icons/native/check'` to bundle only that one.
- **Translations**: `TextField` takes `requiredLabel` and `errorLabel` for screen readers (English by default).

## Develop

Run these in `platforms/react-native/`, after `pnpm install`:

| Task                    | Command                     |
| ----------------------- | --------------------------- |
| Storybook on :6016      | `pnpm dev`                  |
| New component and story | `pnpm gen:component <Name>` |
| Every check             | `pnpm check`                |
| Changelog entry         | `pnpm changeset`            |

Storybook draws the components in the browser with `react-native-web`; fonts and shadows can differ slightly on a device.

Conventions: [AGENTS.md](AGENTS.md). Releases are listed in `CHANGELOG.md`, created by the first release.
