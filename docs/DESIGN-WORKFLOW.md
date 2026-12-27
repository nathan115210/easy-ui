# Design Workflow — Code First

How a screen or component goes from a prompt to finished UI when the person asking is not a designer. Code (tokens,
Storybook, the app's local preview) is the source of truth; a design canvas is at most an archive.

```text
Prompt ─▶ 1. Converge (questions or text options) ─▶ 2. Iterate in the browser ─▶ Sign-off ─▶ 3. Archive (optional)
```

## 1. Converge before building

When a UI/UX request is open-ended or ambiguous, do **not** build a full screen or edit a canvas yet. Do one of:

- Ask **at most 3** sharp questions whose answers change the layout (main task, content priority, platform).
- Show **2–3 layout options** in text or ASCII, each with its trade-off, and recommend one.

Start building once a direction is chosen. A request that is already specific skips this step.

Example, for "make a list page":

```text
A. Dense list          B. Card grid           C. List + detail
┌──────────────┐       ┌─────┐ ┌─────┐        ┌─────┬────────┐
│ ▪ Title    › │       │ img │ │ img │        │ ▪ A │ Title  │
│ ▪ Title    › │       │ Ttl │ │ Ttl │        │ ▪ B │ Body   │
└──────────────┘       └─────┘ └─────┘        └─────┴────────┘
Fast scanning          Images sell            Desktop only
```

## 2. Iterate in the browser

| Working on               | Iterate in                                                                 |
| ------------------------ | -------------------------------------------------------------------------- |
| A web component          | `pnpm dev` in `platforms/web/`, port 6006                                  |
| A product screen         | The Feature repo's own dev server                                          |
| A React Native component | `pnpm dev` in `platforms/react-native/`, port 6016; device details in Expo |
| A SwiftUI component      | `platforms/ios/` in Xcode previews, or `pnpm dev` there for the gallery    |

- Check Light and Dark, mobile and desktop widths, and every state: default, hover, focus, disabled, loading, empty,
  error.
- Change one thing per round and say what changed. Edit the code in place; do not generate a parallel mock-up.
- Style with semantic tokens from the first draft, so the approved preview is already shippable code.
- Avoid canvas tools (Penpot, Figma) here: each round trip costs more tokens than a code edit and its result still has
  to be rebuilt in code.

The step ends when the user approves the preview explicitly.

## 3. Archive in Penpot (optional, after sign-off)

Use [Penpot](https://penpot.app) for a bird's-eye view of the design system and the products. Sync **only finalized**
screens and components, in one pass. The direction is always code → Penpot; never edit tokens in Penpot and export them
back.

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

Penpot has an [official MCP server](https://help.penpot.app/mcp/) that lets an AI tool edit the open file. Use it once
per finalized screen: give it the approved code and have it build the frame from the imported tokens. If the frame
needs a design change, go back to step 2 and change the code.

Figma stays supported for the same archive role; see [FIGMA-SETUP.md](FIGMA-SETUP.md).
