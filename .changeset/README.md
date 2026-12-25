# Changesets

Run `pnpm changeset` and pick **only the packages you changed**. Each package has its own version and `CHANGELOG.md`:

| Changed         | Pick              |
| --------------- | ----------------- |
| `platforms/web/`          | `@easy-ui/web`    |
| `platforms/react-native/` | `@easy-ui/native` |
| `platforms/ios/`          | `@easy-ui/ios`    |
| `shared/<name>` | that package      |

`@easy-ui/storybook-tests` and `@easy-ui/dev-tools` are private and ignored.
