# Design Workflow

The designer agent prepares the official design in Penpot. Nathan signs it off before implementation. Use platform previews to verify the result.

```text
Prompt → Converge → Penpot design → Accessibility review → Nathan’s sign-off → Implementation → Design review
```

## 1. Converge before building

When a UI/UX request is open-ended or ambiguous, do **not** build a full screen or edit a canvas yet. Do one of:

- Ask **at most 3** sharp questions whose answers change the layout (main task, content priority, platform).
- Show **2–3 layout options** in text or ASCII, each with its trade-off, and recommend one.

Start the official design once a direction is chosen. A specific request can skip convergence.

Example, for "make a list page":

```text
A. Dense list          B. Card grid           C. List + detail
┌──────────────┐       ┌─────┐ ┌─────┐        ┌─────┬────────┐
│ ▪ Title    › │       │ img │ │ img │        │ ▪ A │ Title  │
│ ▪ Title    › │       │ Ttl │ │ Ttl │        │ ▪ B │ Body   │
└──────────────┘       └─────┘ └─────┘        └─────┴────────┘
Fast scanning          Images sell            Desktop only
```

## 2. Verify the implementation in platform previews

| Working on               | Iterate in                                                                 |
| ------------------------ | -------------------------------------------------------------------------- |
| A web component          | `pnpm dev` in `platforms/web/`, port 6006                                  |
| A product screen         | The Product repo's own dev server                                          |
| A React Native component | `pnpm dev` in `platforms/react-native/`, port 6016; device details in Expo |
| A SwiftUI component      | `platforms/ios/` in Xcode previews, or `pnpm dev` there for the gallery    |

- Check Light and Dark, mobile and desktop widths, and every state: default, hover, focus, disabled, loading, empty,
  error.
- Compare each state with the signed-off Penpot design and use semantic tokens.

The designer agent reviews the implementation against the signed-off design.

## 3. Penpot design and token sources

The designer agent maintains the official design in Penpot. Token values come from `shared/tokens/src/`. Nathan approves token changes separately.

### Tokens

`shared/tokens/src/` is W3C DTCG JSON, and Penpot
[imports token JSON](https://help.penpot.app/user-guide/design-tokens/#design-tokens-import-export) natively:

1. In the Penpot file, open **Tokens → Tools → Import** and choose the folder `shared/tokens/src`.
   Each file becomes one token set named after its path (`primitives/colors`, `semantics/colors.light`, …).
2. Create two themes: `Light` enables all sets except `colors.dark`, `Dark` enables all sets except `colors.light`.
3. Compare a few values with Storybook before relying on the file.

Know the limits:

- **An import replaces** all sets and themes in the file. Keep tokens in a dedicated library file and repeat step 2
  after each import.
- **Dark values of gradients and elevation do not carry over**: they live in our own extension
  (`$extensions["com.easy-ui.modes"]`), which is not part of the DTCG format.
- **The import has not been tried with these files yet.** Penpot may skip token types it does not support (gradients,
  cubic-bezier and stroke styles are the likely ones). Record the result here after the first import.

### Screens and components

The designer agent can use the Penpot MCP server to edit the official design. Get Nathan’s sign-off on design changes before implementing them.

For Figma exports, see [FIGMA-SETUP.md](FIGMA-SETUP.md).
