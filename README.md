# Easy Design System

Design tokens and components for the `easy-*` product family: one token source, three independent platforms (Web,
React Native, SwiftUI), WCAG 2.2 AA in Light and Dark.

## Platforms

Each platform is maintained on its own: open its folder and everything is there. A component exists only where it is
needed.

| Folder                                                        | Package                | For                                             |
| ------------------------------------------------------------- | ---------------------- | ----------------------------------------------- |
| [`platforms/web/`](platforms/web/README.md)                   | `@nathan115210/web`    | React 19: Next.js, TanStack Start, Vite         |
| [`platforms/react-native/`](platforms/react-native/README.md) | `@nathan115210/native` | Expo and bare React Native                      |
| [`platforms/ios/`](platforms/ios/README.md)                   | `EasyUI` (Swift)       | SwiftUI, iOS 17 and macOS 14                    |
| `shared/`                                                     | several                | Design tokens, icons, codemods and repo tooling |

Each package has its own version and changelog (see [Governance](docs/GOVERNANCE.md)).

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

Requires Node 26+ (`.nvmrc`) and pnpm (version pinned in `package.json#packageManager`). Node 26 no longer ships
Corepack, so install pnpm once with `npm install -g pnpm`.

```bash
pnpm install
cd platforms/web         # or platforms/react-native, or platforms/ios
pnpm dev                 # Storybook, or the gallery in the iOS Simulator
pnpm gen:component Name  # scaffold a component on this platform only
pnpm check               # everything CI checks for this platform
```

iOS work needs only Xcode: drag `platforms/ios/` into it.

Visual changes are reviewed on the pull request: the `Visual` check compares screenshots of the PR against its base
branch and fails on any difference until a reviewer adds the `visual-accepted` label. The full command list is in
[AGENTS.md](AGENTS.md#commands-pnpm--turborepo).

## Contributing

Easy Design System is a Core library: it holds no product logic or product names. When a Feature repo needs something Easy Design System
does not have, contribute it here instead of building it locally — see the
[consumer guide](docs/ai-rules/easy-ui-consumer.md). Record changes to published packages with
`pnpm changeset`.

## License

The source is public, but no license is granted (`UNLICENSED`): it is for use within the `easy-*` product family only.
