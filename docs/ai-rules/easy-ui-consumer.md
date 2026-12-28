# Easy Design System Consumer SOP (Product repos)

Authoritative rules for any AI agent or human doing UI/UX work in a **Product** repo of the `easy-*` product line
(`~/dev/easy-order`, `~/dev/easy-meal*`, `~/dev/easy-radar`, and every future non-Core `easy-*` repo).
Read this file before touching UI. It is the only Easy Design System document a Product task needs up front; open the
guides it links to only when a step calls for them.

Dependency direction is one way: **Product → Core**. Product repos consume `@nathan115210/*` and `EasyUI`; Core never
knows about Product repos.

---

## Start here

| Department  | Team                | Repo                                        | Owns                                                        | Never owns                                                              |
| ----------- | ------------------- | ------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Core**    | UI Team             | `easy-ui`                                   | Tokens, UI components per platform, previews, visual + a11y | Product logic, domain copy, product-named components (`MealCard`)       |
| **Core**    | API Team (future)   | `easy-api` (reserved)                       | Shared API clients, auth SDKs, schemas                      | Product UI, single-app workflows                                        |
| **Core**    | Tools Team (future) | `easy-tools` (reserved)                     | Shared CLIs, scaffolds, lint/CI tooling                     | Product logic                                                           |
| **Product** | Product Teams       | `easy-meal*`, `easy-order`, `easy-radar`, … | Product features, domain logic, flows, page compositions    | Forked or copied Core code, raw design values, bypassed Core components |

Your role follows the repo you are in: in a Product repo, ship product value by consuming Core; in a Core repo, meet
Core's quality gates. Announce every switch (§6).

**Three-question gate — answer before writing UI code:**

1. Does it contain one product's domain rules, copy or layout? → Keep it in the Product repo (§6, Case A).
2. Is it a foundational primitive, or will two or more products reuse it? → Contribute it to Core (§6, Case B or C).
3. Is the boundary unclear? → Stop and ask the user. Never guess.

If the request itself is vague, converge first (§8).

---

## 1. Forbidden in Product repos

| Forbidden                                                                                                                  | Use instead                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Raw design values: hex/rgb/hsl colors, px spacing, font sizes, shadows, radii, z-index numbers                             | Tier 2 tokens: `var(--easy-color-*)`, `var(--easy-space-*)`, `.easy-text-*`, `var(--easy-elevation-*)`, `var(--easy-z-index-*)` |
| Tier 1 primitives (`palette`, `--easy-palette-*`, `palette.brand[40]`)                                                     | The semantic token that names the intent                                                                                        |
| Copying, forking or re-styling a Core component locally (`MyButton` wrapping internal classes, copied `Button.module.css`) | The Core component + its props, `asChild`, or Tier 3 variables (`--easy-button-*`)                                              |
| Overriding internal class names (`.easy-button--primary { … }`)                                                            | Tier 3 variables set through the component's own `className`, or a Core change (§6)                                             |
| `!important` against Easy Design System styles                                                                             | Unlayered app CSS already wins over `@layer easy.*`                                                                             |
| Native modules for UI in RN (custom shadows, blur libraries) without Core review                                           | Ask Core (§6)                                                                                                                   |
| Product names in a Core contribution (`OrderCard`, `mealTone`)                                                             | Generic names (`Card`, `tone`)                                                                                                  |

## 2. Web — Next.js App Router (RSC) and TanStack Start

```tsx
// app/layout.tsx (Next.js) or src/routes/__root.tsx (TanStack Start)
import '@nathan115210/web/styles.css'; // once, before app CSS
import './app.css'; // app CSS: unlayered, so it wins over @layer easy.*

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv" className="easy-enable-dark-mode">
      <body>{children}</body>
    </html>
  );
}
```

- **CSS order**: `@nathan115210/web/styles.css` declares `@layer easy.reset, easy.tokens, easy.components, easy.utilities;`.
  If the app also uses layers (e.g. Tailwind v4), declare the order once: `@layer easy, base, components, utilities;`
  so app layers come after `easy`.
- **Imports**: prefer subpaths in server components for minimal bundles:
  `import { Badge } from '@nathan115210/web/badge'`. Only `Button` is a `'use client'` leaf. `Badge`, `Card`, `Divider`
  and `TextField` render on the server; passing `onChange` or `onClick` makes your own component the client boundary.
- **Font**: load Inter in the app (`next/font` or `@fontsource/inter`). `--easy-font-family-base` falls back to
  `Inter Fallback`, Arial with Inter's metrics, so text does not shift when Inter arrives.
- **First paint** (optional, SSR): inline `@nathan115210/tokens/web/tokens-critical.css` in a `<style>` in `<head>`. It
  holds only the page background, text color and font, so the page does not flash before `styles.css` loads.
- **Language**: pass `locale` to `Button` and `TextField` (`<TextField locale="sv" …>`). They render screen-reader text
  ("Loading", "Error") and fall back to English. On React Native use `requiredLabel` / `errorLabel`; in SwiftUI also
  `loadingLabel`.
- **Units**: write a unit in `label` or `hint` ("Maximum price (SEK)"), even when `trailing` shows it. Screen readers do
  not connect the slots to the input. This applies on every platform.
- **Long lists**: `.easy-cv-auto` on each item skips layout and paint while it is off screen; set `--easy-cv-size` to the
  usual item height.
- **Links**: `asChild` renders Easy styling on your router's link — never wrap a `<button>` in `<a>`:

  ```tsx
  import Link from 'next/link'; // or: import { Link } from '@tanstack/react-router'
  <Button asChild variant="secondary"><Link href="/menu">See menu</Link></Button>
  <Card surface="interactive" asChild><Link href={`/meals/${id}`}>…</Link></Card>
  ```

- **Dark mode**: `easy-enable-dark-mode` (follow OS) or `data-theme="dark"` / `"light"` on any subtree. Colors use CSS
  `light-dark()`, so do not set `color-scheme` yourself.
- **Icons**: `import { CheckIcon } from '@nathan115210/icons/react'` (tree-shakeable, `currentColor`).
- **Local tuning** uses Tier 3 variables only, set on the component itself (`<Button className="checkout-cta">`).
  They are declared on the component's root, so setting them on a parent element has no effect:

  ```css
  .checkout-cta {
    --easy-button-radius: var(--easy-radius-pill);
  }
  ```

  Available: `--easy-button-{bg,fg,border}[-hover]`, `--easy-button-{radius,min-height,padding-inline,max-width}`,
  `--easy-card-{bg,fg,border,radius,shadow,shadow-hover,padding}`.

**Page-level accessibility** — components cannot do this for you:

- [ ] `lang` on `<html>` matches the content; mark a passage in another language with its own `lang`.
- [ ] A skip link to `<main id="main">` is the first focusable element.
- [ ] One `<main>` and one `<h1>` per page; `<header>`, `<nav>` and `<footer>` as landmarks; no skipped heading levels.
- [ ] Repeated items (menu, search results, orders) are a `<ul>` with `<li>`, so screen readers announce the count.

## 3. React Native — Expo and bare

```tsx
import { ThemeProvider, Button, Card, Badge } from '@nathan115210/native';

export default function App() {
  return (
    <ThemeProvider mode="system">
      {/* 'system' | 'light' | 'dark' */}
      <Root />
    </ThemeProvider>
  );
}
```

- Custom styles: `const theme = useTheme();` then `theme.color.background.elevated`, `theme.space.l`,
  `theme.typography.bodyMedium`. Never hardcode values.
- Icons: `import { CheckIcon } from '@nathan115210/icons/native'` (requires `react-native-svg`, included in Expo SDKs;
  bare apps install it once). `@nathan115210/native` itself has no native dependencies.

## 4. SwiftUI

```swift
// Package.swift of the app
.package(url: "https://github.com/<org>/easy-ui-swift.git", from: "0.1.0")
// target dependencies: "EasyUI" (re-exports EasyUITokens), optionally "EasyUIIcons"

import EasyUI

EasyButton("Place order", variant: .primary, fullWidth: true) { placeOrder() }
Text("Today").easyTextStyle(.headingLarge).foregroundStyle(EasyColor.textDefault)
```

Colors resolve Light/Dark automatically; use `EasyColor`, `EasySpacing`, `EasyRadius`, `.easyElevation(...)`.

## 5. Semantic token decision table

Pick the surface first, then the foreground named `on-<surface>`. Never mix pairs.

| Surface (background)                 | Text / icon on it                                                         | Typical use                     |
| ------------------------------------ | ------------------------------------------------------------------------- | ------------------------------- |
| `background-base` (page)             | `text-default`, `text-medium`, `icon-default`                             | Page content                    |
| `background-elevated` / `-floating`  | `text-default`, `text-medium`                                             | Cards, sheets, menus            |
| `background-brand`                   | `text-on-brand`, `icon-on-brand`                                          | Primary action                  |
| `background-alert-bold` (+ `-hover`) | `text-on-alert-bold`                                                      | Destructive action, error badge |
| `background-warning-bold`            | `text-on-warning-bold`                                                    | Warning badge                   |
| `background-positive-bold`           | `text-on-positive-bold`                                                   | Success badge                   |
| `background-information-bold`        | `text-on-information-bold`                                                | Info badge (Glacier Teal)       |
| `background-neutral-bold`            | `text-on-neutral-bold`                                                    | Neutral badge                   |
| `background-*-subtle`                | `text-negative` / `-positive` / `-warning` / `text-info` / `text-default` | Inline status                   |
| Links on any surface                 | `text-brand` → hover `text-brand-hover`                                   | Navigation                      |
| Inputs                               | `border-default` → `-hover` → `-focus`; error `border-negative`           | Forms                           |

`text-brand-inverted`, `text-default-inverted` and `text-default-fixed` (and the `icon-*` ones) are deprecated: editors
and Xcode mark them. Use `text-on-*` / `icon-on-*`.

**Brand and density** are not runtime switches today: products share the Easy palette, and a rebrand changes Tier 1
in Core. If a product needs its own brand palette or a compact density (e.g. a POS terminal), request it through §6
with the concrete palette or sizes.

## 6. When Core does not cover a need

Run the gate in "Start here" first, then follow the matching case.

### Case A — product-specific composition → stay in the Product repo

Compose `@nathan115210/*` components and semantic tokens locally (an order summary layout, a meal tile with business rules).
Do not add anything to `easy-ui`.

### Case B — the component exists but lacks a reusable prop, variant or state → Core PR

1. Tell the user which component lacks what, and propose the smallest backwards-compatible API.
2. Announce `[Role Switch: Product (<repo>) → Core / UI Team (easy-ui)]`. For a missing or changed component, follow the Draft and sign-off process in Case C. Create the ticket branch in its own worktree from `master`.
3. Work only in the folder of the platform you came from: `platforms/web/`, `platforms/react-native/` or
   `platforms/ios/` (in Xcode). Read the root `AGENTS.md` and that folder's `AGENTS.md`, and implement to the Core PR
   quality gates.
4. Run `pnpm check` in that folder, add a changeset (`pnpm changeset`) for that package only and open the PR in `easy-ui`.
5. Keep dependent Product tickets blocked until Nathan releases the component. Then resume on the existing branch with the released version.

A missing token, icon or label, or a bug in Core, follows Case B too.

### Case C — a reusable component does not exist → Draft, sign-off, Core ticket

1. Propose a **Component Mini-Spec** of at most 15 lines, with a generic name:

   ```text
   Name:      Component name (generic, no product words)
   Purpose:   One sentence, and which products need it
   Props:     name: type = default
   Variants:  …
   States:    default, hover, focus, disabled, loading, error, …
   A11y:      role, accessible name, keyboard, VoiceOver / TalkBack
   Tokens:    semantic tokens per part
   Platform:  the one that needs it now (web, react-native or ios)
   ```

2. The designer agent adds the component as a Draft in Easy UI in Penpot and designs the Product flow. The reviewer agent checks accessibility.
3. Wait for Nathan to sign off the Product design and component together. The designer agent then opens the easy-ui ticket with the signed-off link and states. Link dependent Product tickets and mark them blocked.
4. The code agent creates a dedicated worktree from `master`, implements the approved platform, previews and tests, adds a changeset and opens the Core PR for code and design review.
5. After Nathan merges and releases the component, the designer agent removes Draft status. Follow Case B step 5.

Follow the global Git rules for ticket authorization. Keep dependent Product tickets blocked until release.

## 7. Upgrades

Follow `docs/GOVERNANCE.md` in easy-ui: read the changeset notes, run the listed codemod
(`node ~/dev/easy-ui/shared/codemod/bin/cli.js <transform> src`), fix deprecation warnings before the next major.

## 8. Low-token design loop

The user drives design by prompt and is not a designer. Full guide: `docs/DESIGN-WORKFLOW.md`.

1. **Converge before building.** For an open-ended or ambiguous UI request, do not build a full screen or touch a design
   canvas. First ask at most 3 sharp questions, or show 2–3 layout options in text or ASCII.
2. The designer agent prepares the official design in Penpot. The reviewer agent checks accessibility and Nathan signs off before implementation.
3. Verify the implementation against the signed-off design in platform previews, including Light and Dark and all applicable states.
