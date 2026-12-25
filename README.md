# Easy Design System

Design tokens and components for the `easy-*` product family: one token source, three platforms (Web, React Native,
SwiftUI), WCAG 2.2 AA in Light and Dark.

## Packages

| Package            | Platform          | What it gives you                                                       |
| ------------------ | ----------------- | ----------------------------------------------------------------------- |
| `@easy-ui/tokens`  | All               | Design tokens (W3C DTCG) compiled to CSS variables, RN themes and Swift |
| `@easy-ui/web`     | React 19          | Components for Next.js App Router (RSC/SSR), TanStack Start and Vite    |
| `@easy-ui/native`  | React Native      | Components and `ThemeProvider` for Expo and bare React Native           |
| `@easy-ui/icons`   | React · RN        | One SVG source compiled to React and React Native (`react-native-svg`)  |
| `@easy-ui/core`    | Platform-neutral  | Variant enums and assistive labels (`t()`) shared by every platform     |
| `@easy-ui/codemod` | Tooling           | `jscodeshift` migrations for breaking changes                           |
| `EasyUI` (Swift)   | iOS 17 · macOS 14 | Swift package with `EasyUI`, `EasyUITokens` and `EasyUIIcons` libraries |

All packages share one version (see [Governance](docs/GOVERNANCE.md)).

## Quick start

### Web

```tsx
// Root layout once, before your app CSS. Includes the tokens.
import '@easy-ui/web/styles.css';
import { Button } from '@easy-ui/web';

export const Save = () => <Button variant="primary">Save</Button>;
```

### React Native

```tsx
import { Button, ThemeProvider } from '@easy-ui/native';

export const App = () => (
  <ThemeProvider mode="system">
    <Button variant="primary">Save</Button>
  </ThemeProvider>
);
```

### SwiftUI

```swift
// Package.swift
.package(url: "<easy-ui-swift mirror>", from: "0.1.0")
```

```swift
import EasyUI
```

### Icons and migrations

```tsx
import { CheckIcon } from '@easy-ui/icons/react'; // React Native: '@easy-ui/icons/native'
```

```bash
npx @easy-ui/codemod text-inverted-to-on src/
```

## Components

`Badge` · `Button` · `Card` · `Divider` · `TextField`, with the same API on Web, React Native and SwiftUI.
Browse them in Storybook (`pnpm dev`, then <http://localhost:6006>).

## Documentation

| Read                                                | When                                                      |
| --------------------------------------------------- | --------------------------------------------------------- |
| [Consumer guide](docs/ai-rules/easy-ui-consumer.md) | Building UI in a Feature repo with Easy Design System     |
| [Development standards](DEVELOPMENT-STANDARDS.md)   | Changing tokens, components or tooling in this repo       |
| [Linking guide](docs/LINKING-GUIDE.md)              | Using an unreleased or released version in a Feature repo |
| [Design workflow](docs/DESIGN-WORKFLOW.md)          | Going from a prompt to approved UI                        |
| [Governance](docs/GOVERNANCE.md)                    | Versioning, deprecations, breaking changes, releases      |
| [Figma setup](docs/FIGMA-SETUP.md)                  | Keeping the Figma libraries in sync with the tokens       |
| [AGENTS.md](AGENTS.md)                              | Working in this repo with an AI agent                     |

## Development

Requires Node 22+ and pnpm (version pinned in `package.json#packageManager`).

```bash
pnpm install
pnpm dev                 # tokens + web in watch mode, Storybook on :6006
pnpm before-push-check   # lint, build Storybook, export checks, unit + contrast tests
pnpm gen:component Name  # scaffold a component on all three platforms
```

Visual changes are reviewed on the pull request: the `Visual` check compares screenshots of the PR against its base
branch and fails on any difference until a reviewer adds the `visual-accepted` label. The full command list is in
[AGENTS.md](AGENTS.md#commands-pnpm--turborepo).

## Contributing

Easy Design System is a Core library: it holds no product logic or product names. When a Feature repo needs something Easy Design System
does not have, contribute it here instead of building it locally — see the
[consumer guide](docs/ai-rules/easy-ui-consumer.md). Record changes to published packages with
`pnpm changeset`.

## License

Private and unlicensed (`UNLICENSED`): for use within the `easy-*` product family only.
