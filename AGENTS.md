# AGENTS.md — Easy Design System

**Code Factory — Core / UI Team.** This repo is a shared platform: Feature repos depend on it, never the other way
around. Work arriving from a Feature repo follows `docs/ai-rules/easy-ui-consumer.md` §6 and must pass the
[Core PR quality gates](#core-pr-quality-gates).

Provider-neutral router for AI agents (Claude Code, Codex, Antigravity, Ollama-driven tools) and humans.
Read this file, then **only** the scoped file for the area you edit — do not load the others.

| You are editing                                                | Also read                                |
| -------------------------------------------------------------- | ---------------------------------------- |
| `packages/tokens/**`, `packages/dev-tools/**`                  | `DEVELOPMENT-STANDARDS.md` §2            |
| `packages/web/**`, `apps/storybook/**`                         | `packages/web/AGENTS.md`                 |
| `packages/native/**`                                           | `packages/native/AGENTS.md`              |
| `packages/swiftui/**`                                          | `packages/swiftui/AGENTS.md`             |
| `packages/core/**`, `packages/icons/**`, `packages/codemod/**` | `DEVELOPMENT-STANDARDS.md` §5, §9        |
| A **Feature** repo (`easy-order`, `easy-meal*`, …)             | `docs/ai-rules/easy-ui-consumer.md` only |
| Linking or releasing to Feature repos                          | `docs/LINKING-GUIDE.md`                  |
| Open-ended design work, previews, Penpot                       | `docs/DESIGN-WORKFLOW.md`                |
| Releases, deprecations, breaking changes                       | `docs/GOVERNANCE.md`                     |

## Repository map

| Package              | Role                                                                  |
| -------------------- | --------------------------------------------------------------------- |
| `@easy-ui/tokens`    | Single source of truth: DTCG JSON → Style Dictionary 5 → Web/RN/Swift |
| `@easy-ui/core`      | Platform-neutral variant enums + assistive labels (`t()`)             |
| `@easy-ui/web`       | React 19 components (RSC/SSR safe), CSS Modules in `@layer easy.*`    |
| `@easy-ui/native`    | React Native components — pure JS/TS, no native modules               |
| `@easy-ui/icons`     | One SVG source → React, React Native (`react-native-svg`), SwiftUI    |
| `@easy-ui/codemod`   | `jscodeshift` transforms for breaking changes                         |
| `packages/swiftui`   | Swift Package `EasyUI` (`EasyUITokens`, `EasyUIIcons`, `EasyUI`)      |
| `packages/dev-tools` | Contrast, lint-rule, API-parity checks; generators; Figma sync        |
| `apps/storybook`     | Storybook 11 docs, play tests, Playwright visual + axe a11y           |

## Golden rules

1. **Tokens flow one way**: edit `packages/tokens/src/**/*.json`, run `pnpm --filter @easy-ui/tokens build`.
   Never hand-edit `dist/` or `packages/swiftui/Sources/EasyUITokens/` (generated).
2. **Tier 1 (`palette.*`) never reaches components.** Components use Tier 2 (`--easy-color-*`, `theme.color.*`,
   `EasyColor.*`) or Tier 3 component variables (`--easy-button-*`). A rebrand edits Tier 1 only.
3. **No raw colors or `!important` in components** — enforced by Stylelint (`easy/semantic-color-only`) and ESLint.
4. **One API on three platforms.** Variant arrays live in `@easy-ui/core`; SwiftUI enums must match
   (`pnpm --filter @easy-ui/dev-tools check:api-parity`). Change one platform → change all three + stories + tests.
   Exception: work the parity check does not cover may ship on one platform if the PR links a GitHub issue for each
   missing one.
5. **WCAG 2.2 AA in Light and Dark.** New pairings go into `packages/dev-tools/check-contrast.mjs`.
6. **Core has zero product logic or product names** (Code Factory one-way rule: Feature → Core).

## Core PR quality gates

- Smallest backwards-compatible API; generic names, no product rules or copy.
- Semantic tokens only, Light + Dark, WCAG 2.2 AA.
- Unit tests, plus a Storybook story and docs page for every new variant and state.
- All three platforms, or a linked parity issue (golden rule 4).
- `pnpm before-push-check` and, for web changes, `pnpm test:a11y` and `pnpm test:interactions` pass; `pnpm test:swift`
  for SwiftUI changes. Full list of merge blockers: `docs/GOVERNANCE.md` §6.
- A changeset (`pnpm changeset`) for every change to a published package.

## Commands (pnpm + Turborepo)

| Task                  | Command                                                          |
| --------------------- | ---------------------------------------------------------------- |
| Install               | `pnpm install`                                                   |
| Dev (tokens+web+docs) | `pnpm dev`                                                       |
| Build all packages    | `pnpm build`                                                     |
| Unit + contrast tests | `pnpm test`                                                      |
| Lint                  | `pnpm lint`                                                      |
| Package export gates  | `pnpm check:exports`                                             |
| Before pushing        | `pnpm before-push-check`                                         |
| A11y / visual / play  | `pnpm test:a11y` · `pnpm test:visual` · `pnpm test:interactions` |
| API parity            | `pnpm check:api-parity`                                          |
| Swift                 | `pnpm test:swift`                                                |
| New component         | `pnpm gen:component <Name>`                                      |
| Feature repo pointer  | `node scripts/sync-feature-repo-rules.mjs <repo> [--dry-run]`    |

Visual changes: the PR check `Visual` screenshots base and PR in CI and fails on any diff (report in the
`visual-diff` artifact). A human accepts it with the `visual-accepted` label; screenshots are never committed.

## Toolchain exceptions (keep until upstream support lands)

| Exception                                                                            | Reason                                       |
| ------------------------------------------------------------------------------------ | -------------------------------------------- |
| `typescript` → `npm:@typescript/typescript6`; `tsc` from `@typescript/native` (TS 7) | typescript-eslint does not support TS 7      |
| `@babel/core@^7` in `@easy-ui/native`                                                | `@react-native/jest-preset` peer requirement |
| RNTL 14: `render` / `fireEvent` are async                                            | Always `await` them                          |
| pnpm `allowBuilds` (not `onlyBuiltDependencies`)                                     | pnpm 11+ setting name                        |

## Do not

- Add runtime CSS-in-JS, network calls, global state, or native modules to components.
- Add `any`, `@ts-ignore`, `eslint-disable`, or `--no-verify` to get a build through.
- Change Tier 2 mappings without re-running `pnpm test:contrast` for both modes.
- Stage, commit or push without explicit human approval.
