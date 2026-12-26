# Changesets

Run `pnpm changeset` and pick **only the packages you changed**. Each package has its own version and `CHANGELOG.md`:

| Changed                   | Pick                   |
| ------------------------- | ---------------------- |
| `platforms/web/`          | `@nathan115210/web`    |
| `platforms/react-native/` | `@nathan115210/native` |
| `platforms/ios/`          | `@nathan115210/ios`    |
| `shared/<name>`           | that package           |

`@nathan115210/storybook-tests` and `@nathan115210/dev-tools` are private and ignored.
