# Easy Design System Consumer SOP (Feature repos)

Authoritative rules for any AI agent or human doing UI/UX work in a **Feature** repo of the `easy-*` product line
(`~/dev/easy-order`, `~/dev/easy-meal*`, `~/dev/easy-radar`, and every future non-Core `easy-*` repo).
Read this file before touching UI. It is the only Easy Design System document a Feature task needs.

Dependency direction is one way: **Feature → Core**. Feature repos consume `@easy-ui/*` and `EasyUI`; Core never
knows about Feature repos.

---

## 1. Forbidden in Feature repos

| Forbidden                                                                                                                  | Use instead                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Raw design values: hex/rgb/hsl colors, px spacing, font sizes, shadows, radii, z-index numbers                             | Tier 2 tokens: `var(--easy-color-*)`, `var(--easy-space-*)`, `.easy-text-*`, `var(--easy-elevation-*)`, `var(--easy-z-index-*)` |
| Tier 1 primitives (`palette`, `--easy-palette-*`, `palette.brand[40]`)                                                     | The semantic token that names the intent                                                                                        |
| Copying, forking or re-styling a Core component locally (`MyButton` wrapping internal classes, copied `Button.module.css`) | The Core component + its props, `asChild`, or Tier 3 variables (`--easy-button-*`)                                              |
| Overriding internal class names (`.easy-button--primary { … }`)                                                            | Tier 3 variables set through the component's own `className`, or a Core change (§5)                                             |
| `!important` against Easy Design System styles                                                                             | Unlayered app CSS already wins over `@layer easy.*`                                                                             |
| Native modules for UI in RN (custom shadows, blur libraries) without Core review                                           | Ask Core (§5)                                                                                                                   |
| Product names in a Core contribution (`OrderCard`, `mealTone`)                                                             | Generic names (`Card`, `tone`)                                                                                                  |

## 2. Web — Next.js App Router (RSC) and TanStack Start

```tsx
// app/layout.tsx (Next.js) or src/routes/__root.tsx (TanStack Start)
import '@easy-ui/web/styles.css'; // once, before app CSS
import './app.css'; // app CSS: unlayered, so it wins over @layer easy.*

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv" className="easy-enable-dark-mode">
      <body>{children}</body>
    </html>
  );
}
```

- **CSS order**: `@easy-ui/web/styles.css` declares `@layer easy.reset, easy.tokens, easy.components, easy.utilities;`.
  If the app also uses layers (e.g. Tailwind v4), declare the order once: `@layer easy, base, components, utilities;`
  so app layers come after `easy`.
- **Imports**: prefer subpaths in server components for minimal bundles:
  `import { Badge } from '@easy-ui/web/badge'`. `Button` and `TextField` are `'use client'` leaves; `Badge`, `Card`
  (static), `Divider` render on the server.
- **Links**: `asChild` renders Easy styling on your router's link — never wrap a `<button>` in `<a>`:

  ```tsx
  import Link from 'next/link'; // or: import { Link } from '@tanstack/react-router'
  <Button asChild variant="secondary"><Link href="/menu">See menu</Link></Button>
  <Card surface="interactive" asChild><Link href={`/meals/${id}`}>…</Link></Card>
  ```

- **Dark mode**: `easy-enable-dark-mode` (follow OS) or `data-theme="dark"` / `"light"` on any subtree.
- **Icons**: `import { CheckIcon } from '@easy-ui/icons/react'` (tree-shakeable, `currentColor`).
- **Local tuning** uses Tier 3 variables only, set on the component itself (`<Button className="checkout-cta">`).
  They are declared on the component's root, so setting them on a parent element has no effect:

  ```css
  .checkout-cta {
    --easy-button-radius: var(--easy-radius-pill);
  }
  ```

  Available: `--easy-button-{bg,fg,border}[-hover]`, `--easy-button-{radius,min-height,padding-inline,max-width}`,
  `--easy-card-{bg,fg,border,radius,shadow,shadow-hover,padding}`.

## 3. React Native — Expo and bare

```tsx
import { ThemeProvider, Button, Card, Badge } from '@easy-ui/native';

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
- Icons: `import { CheckIcon } from '@easy-ui/icons/native'` (requires `react-native-svg`, included in Expo SDKs;
  bare apps install it once). `@easy-ui/native` itself has no native dependencies.

## 4. SwiftUI

```swift
// Package.swift of the app
.package(url: "https://github.com/<org>/easy-ui-swift.git", from: "0.2.0")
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

`text-brand-inverted`, `text-default-inverted` and `text-default-fixed` still exist for compatibility; new code uses
`text-on-*`.

**Brand and density** are not runtime switches today: products share the Easy palette, and a rebrand changes Tier 1
in Core. If a product needs its own brand palette or a compact density (e.g. a POS terminal), request it through §6
with the concrete palette or sizes.

## 6. When Core is missing something — role switch

Trigger a role switch when the need is **reusable** (another product could want it) and Core lacks it: a new
component, variant, token, icon, label, or a bug in Easy Design System. Do **not** hack around it locally.

1. Announce: `[Role Switch: Feature (<repo>) → Core / UI Team (easy-ui)]`.
2. In `~/dev/easy-ui`, read its root `AGENTS.md`, implement under Core standards (all three platforms, stories,
   tests, contrast), and run `pnpm before-push-check`. Add a changeset.
3. Open the PR in `easy-ui`; do not vendor the change into the Feature repo.
4. Announce: `[Role Switch: Core / UI Team (easy-ui) → Feature (<repo>)]` and consume the released version.

Product-specific composition (an order summary layout, a meal tile with business rules) stays in the Feature repo,
built from Core components.

## 7. Upgrades

Follow `docs/GOVERNANCE.md` in easy-ui: read the changeset notes, run the listed codemod
(`npx @easy-ui/codemod <transform> src`), fix deprecation warnings before the next major.
