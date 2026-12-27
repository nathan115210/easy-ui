# Development Standards — Easy Design System

## 1. Architecture

- **pnpm workspaces + Turborepo** (Node ≥ 26, pnpm ≥ 11 via `packageManager`). Shared versions live in the
  `pnpm-workspace.yaml` catalog; internal links use `workspace:^`. Packages are ESM, `"sideEffects"` limited to CSS.
- **Folders**: `platforms/web/`, `platforms/react-native/` and `platforms/ios/` are independent and never import each other. They share only design
  values and tooling from `shared/`.
- **Build graph** (Turborepo `^build`): `shared/tokens` → `web` and `react-native`; `shared/icons` is independent. Both also
  write Swift sources into `platforms/ios/`, declared as Turborepo outputs so a cached build restores them.
- **Versioning**: Changesets, one version and changelog per package (see `docs/GOVERNANCE.md`).

## 2. Token tiers

| Tier | Namespace                                              | Who may use it                       |
| ---- | ------------------------------------------------------ | ------------------------------------ |
| 1    | `palette.*` (primitives)                               | Only Tier 2 token files              |
| 2    | `color.*`, `gradient.*`, `elevation.*`, `typography.*` | Components and product code          |
| 3    | `--easy-<component>-*` (e.g. `--easy-button-bg`)       | Declared by a component; overridable |

- DTCG JSON (`$value`, `$type`, `$description`). References use `{palette.brand.40}`.
- **Light and Dark (web)**: a color is one `light-dark(<light>, <dark>)` value that follows `color-scheme`, which the
  theme selectors set. Gradients and shadows cannot use `light-dark()` and are declared per theme.
- Mode-specific values: `colors.light.json` / `colors.dark.json`; composite tokens (gradients, elevation) declare their
  Dark value in `$extensions["com.easy-ui.modes"].dark`.
- Web CSS custom properties: `--easy-<category>-<name>` (e.g. `--easy-color-background-brand`). Primitives are **not**
  emitted as CSS variables, so they cannot leak into component CSS.
- **Foreground on fills**: every `background.*-bold` (and `background.brand`) has an explicit `text.on-*` /
  `icon.on-*` partner. `*-inverted` / `*-fixed` are deprecated; new code uses `on-*`
  (`@nathan115210/codemod text-inverted-to-on` migrates the unambiguous cases).
- **OKLCH metadata** is derived by the build (`dist/json/palette.json` `$extensions["com.easy-ui.oklch"]`,
  `semantic-colors.json` `oklch`) — never hand-written, so it cannot drift from the sRGB source.
- **Tier 3 rules**: declared at the top of `.root`, default to a Tier 2 token, consumed below. Stylelint accepts a
  Tier 3 variable in a color property only when it is declared in the same file and resolves to Tier 2 tokens.

## 3. Naming

| Thing          | Web                            | React Native             | SwiftUI                  |
| -------------- | ------------------------------ | ------------------------ | ------------------------ |
| Component      | `Button`                       | `Button`                 | `EasyButton`             |
| CSS class      | `.easy-button--primary`        | —                        | —                        |
| Variant enums  | `'primary' \| 'secondary'`     | same strings             | `.primary`, `.secondary` |
| Semantic color | `var(--easy-color-text-brand)` | `theme.color.text.brand` | `EasyColor.textBrand`    |
| Icon           | `<CheckIcon />`                | `<CheckIcon />`          | `EasyIconView(.check)`   |

CSS Module class keys are kebab-case (`styles['size-large']`); the build maps them to `easy-<component>--<key>`
(`root` → `easy-<component>`).

## 4. Components

- **One folder per component** (easy deletion principle): `Name.tsx`, `Name.module.css`, `Name.types.ts`,
  `Name.test.tsx`, `index.ts`. Deleting the folder and its export line removes the component completely.
  Scaffold with `pnpm gen:component <Name>` in the platform folder.
- **Presentational only**: props in, callbacks out. No data fetching, no global state, no side effects at import.
- **Strict TypeScript**: no `any`, no non-null assertions on props, exported `*Props` types for every component.
- **React 19**: `ref` is a regular prop; no `forwardRef`. Web relative imports use `.js` specifiers.
- **RSC/SSR**: no `window`/`document` during render; `'use client'` only on a leaf with its own handlers or client hooks
  (`Button`); `useId` works on the server.
- **Styling (web)**: CSS Modules + `--easy-*` variables; hover inside `@media (hover: hover) and (pointer: fine)`;
  focus via `:focus-visible` using `--easy-focus-ring-*`; motion via `--easy-motion-*` (reduced motion zeroes them).
- **Cascade layers**: `styles.css` declares `@layer easy.reset, easy.tokens, easy.components, easy.utilities`.
  Never write `@layer` in a module; never use `!important`. Unlayered app CSS always wins, also over the reduced-motion
  reset: product animations take their duration from `--easy-motion-duration-*`, which that setting turns to 0.
- **Responsive**: viewport media queries for page layout; `@container` for components inside `.easy-container` /
  `.easy-cq`. Display text sizes are fluid (`clamp()`), everything else uses fixed token sizes.
- **Styling (native)**: `StyleSheet.create` factories receiving the theme; no raw color literals.
- **SwiftUI**: `EasyColor` / `EasySpacing` / `EasyRadius` only; Dynamic Type via `@ScaledMetric` and `easyTextStyle`.

### 4.1 Headless primitives (`asChild`)

- `asChild` renders the single child element instead of the component's own element, merging props through the
  local `Slot` (`platforms/web/src/utils/Slot.tsx`). It exists so routers' links (`next/link`, TanStack `Link`) get
  component styling without wrapper elements or nested interactive content.
- Slot merge rules: `className` joined, `style` shallow-merged (child wins), event handlers composed (child first;
  the component's handler is skipped if the child called `preventDefault()`), refs composed, other child props win
  unless they are `undefined`.
- Exactly one element child (no fragment); anything else throws a descriptive error. Read it with `onlyElement`, which
  also resolves the lazy references that server components pass.
- The child must be interactive and keep its native semantics (`<a href>` stays a link). Components never add
  `role` to fake another element.
- States a link cannot express natively map to ARIA: `disabled`/`loading` → `aria-disabled` + blocked activation. Blocking
  replaces the child's own click handlers, and a disabled link leaves the tab order.
- Supported today: `Button`, interactive `Card`. Add `asChild` only where a consumer needs a different element.

## 5. Component APIs

- Each platform defines its own components, props and variant arrays, next to the component. There is no shared
  contract and no parity check; a component may exist on one platform only.
- When the same component exists on several platforms, prefer the same names (`variant`, `size`, `tone`) unless the
  platform has its own idiom (`onClick`, `onPress`, `action`).

## 6. Accessibility (WCAG 2.2 AA)

- Text contrast ≥ 4.5:1, UI boundaries and focus ≥ 3:1, in Light **and** Dark (`pnpm test:contrast`).
- Touch targets ≥ 44×44 px/pt on touch devices; web `small` buttons keep a 24×24 minimum (WCAG 2.5.8, asserted for
  every story in `accessibility.spec.ts`).
- Every input has a visible label; hint and error are linked via `aria-describedby`, `aria-invalid` on error.
- Loading buttons keep focus (`aria-disabled`, `aria-busy`) and announce a localized label (`t('loading', locale)`).
- Errors that appear while the user types are announced: a live region that is always mounted (web, Android) or an
  announcement (iOS).
- Text wraps; it is never cut off. No sideways scrolling at 320px with 200% text (asserted in `accessibility.spec.ts`).
- Lines and boundaries are borders, not backgrounds, because forced colors remove backgrounds.
- Never convey meaning by color alone; badges carry text. Icons are decorative unless given `title` / `label`.
- Respect `prefers-reduced-motion` / Reduce Motion.

## 7. Documentation

- Each web component has `<Name>.stories.tsx` (every variant + states, Light/Dark) and `<Name>.mdx` (usage, do/don't,
  a11y notes). Interactive components add `Interaction · …` stories with `play()` tests
  (tags `interaction`, `skipVisual`).
- React Native components have stories in `platforms/react-native/stories/`; SwiftUI components have `#Preview`s and a section in
  `platforms/ios/Gallery.swiftpm`.
- Foundation docs (Colors, Typography, Spacing & Grid, Elevation) are generated from the token build output.

## 8. Tests

| Layer        | Tool                                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Tokens       | `check-contrast.mjs` (both modes), `color.test.mjs`, `figma-sync.test.mjs`                                                 |
| Icons        | `parse.test.mjs` (SVG validation, Swift paths), `icons.test.mjs`                                                           |
| Lint rules   | `lint-semantic-colors.test.mjs`                                                                                            |
| Web          | Vitest + Testing Library + jsdom                                                                                           |
| Native       | Jest + React Native Testing Library                                                                                        |
| SwiftUI      | Swift Testing (`swift test`)                                                                                               |
| Interactions | Storybook `play()` via `storybook/test`, run by `interactions.spec.ts`                                                     |
| Visual       | Playwright screenshots (Desktop Chrome + Pixel 5), per-OS baselines, `threshold: 0.05`                                     |
| A11y         | Playwright + `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`), 2.5.8, 320px + 200% text, forced colors |
| Packages     | `check:exports`: publint, attw (`esm-only`), size-limit                                                                    |

## 9. Shared packages

- **`@nathan115210/icons`**: one 32px-grid SVG per icon in `svg/`, stroke-only `<path>` with absolute M/L/H/V/C/Z
  commands (validated by `build.mjs`). Generates React, React Native (`react-native-svg`, optional peer) and the
  SwiftUI `EasyUIIcons` target. Bundlers without tree shaking (Metro) can import one icon:
  `@nathan115210/icons/native/check`. Icons inherit `currentColor` / take a theme color; never hard-code a color.
- **`@nathan115210/codemod`**: one jscodeshift transform per migration, with input/output fixtures, an idempotency test
  and a CLI test. A transform rewrites only what is unambiguous and reports the rest with file:line.
