# AGENTS.md — `@nathan115210/web`

Scope: React 19 components for Next.js App Router (RSC/SSR), TanStack Start, and Vite. Read the root `AGENTS.md` first.

Everything for web is in this folder: components in `src/`, Storybook in `.storybook/` and `stories/`. Do not edit
`platforms/react-native/` or `platforms/ios/` for a web task; components need no counterpart there.

## Component folder (easy deletion principle)

```text
src/components/<Name>/
  <Name>.tsx         # 'use client' only if it has handlers or hooks beyond useId
  <Name>.module.css  # classes are kebab-case; root class = .root → .easy-<name>
  <Name>.types.ts    # Props extend native element attributes; variant arrays are defined here
  <Name>.test.tsx    # Vitest + Testing Library; assert roles, names, ARIA, classes
  index.ts
```

Scaffold with `pnpm gen:component <Name>` (web files and a story only).

## CSS rules

- Component CSS lives in `@layer easy.components` (added by `scripts/bundle-css.mjs`); never write `@layer` by hand
  in a module file.
- Expose Tier 3 variables at the top of `.root` (`--easy-button-bg: var(--easy-color-background-brand)`) and consume
  them below. Consumers override Tier 3 variables, never internal class names.
- Only `--easy-color-*`, `--easy-gradient-*` in color properties (Stylelint `easy/semantic-color-only`).
- Text wraps: no `nowrap` or `ellipsis`. Draw lines as borders, not backgrounds (forced colors remove backgrounds).
- Hover inside `@media (hover: hover) and (pointer: fine)`; focus via `:focus-visible` with `--easy-focus-ring-*`.
- Touch: `@media (pointer: coarse)` keeps 44px targets. Small pointer targets stay ≥ 24px (WCAG 2.5.8).

## React rules

- Relative imports use `.js` specifiers (`./Button.js`, `../labels/index.js`) so emitted `.d.ts` resolve under
  `node16`/`nodenext`; `check:exports` (attw) fails otherwise.
- No `window`/`document` during render. React 19 `ref` as a prop (no `forwardRef`).
- `asChild` uses the local `Slot` (`src/utils/Slot.tsx`) — merge `className`, `ref`, handlers; one child only.
- Assistive strings come from `t(key, locale)` in `src/labels/` (public as `@nathan115210/web/labels`).
- New subpath → add it to `package.json#exports` (`vite.config.ts` builds its entries from there) and `.size-limit.json`.

## Commands (run in `platforms/web/`)

```bash
pnpm dev          # Storybook on :6006, rebuilds tokens and components on change
pnpm check        # lint, types, unit tests, exports, Storybook build, a11y, interactions
pnpm test:visual  # screenshots against your own earlier local run
pnpm changeset    # pick @nathan115210/web only
```

Every story needs Light/Dark coverage (automatic) and, for interactive components, a `play()` test.
