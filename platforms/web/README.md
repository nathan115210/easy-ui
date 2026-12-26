# @nathan115210/web

React 19 components for Next.js App Router (RSC/SSR), TanStack Start and Vite.

## Use

```tsx
// Root layout, once, before your app CSS. styles.css already includes the tokens.
import '@nathan115210/web/styles.css';
import { Button } from '@nathan115210/web';

export const Save = () => <Button variant="primary">Save</Button>;
```

- **Dark mode**: `class="easy-enable-dark-mode"` on `<html>` follows the OS; `data-theme="dark"` or `"light"` forces a
  subtree.
- **Icons**: `import { CheckIcon } from '@nathan115210/icons/react'`.
- **Language**: `Button` and `TextField` take `locale` (BCP 47) for their screen-reader text.
- **Custom styles**: your unlayered CSS wins over `@layer easy.*`; tune a component through its `--easy-<component>-*`
  variables.

## Develop

Run these in `platforms/web/`, after `pnpm install`:

| Task                    | Command                     |
| ----------------------- | --------------------------- |
| Storybook on :6006      | `pnpm dev`                  |
| New component and story | `pnpm gen:component <Name>` |
| Every check             | `pnpm check`                |
| Changelog entry         | `pnpm changeset`            |

Conventions: [AGENTS.md](AGENTS.md). Releases are listed in `CHANGELOG.md`, created by the first release.
