# AGENTS.md — Easy Design System

**Code Factory — Core / UI Team.** This repo is a shared platform: Product repos depend on it, never the other way
around. Work arriving from a Product repo follows `docs/ai-rules/easy-ui-consumer.md` §6 and must pass the
[Core PR quality gates](#core-pr-quality-gates).

Provider-neutral router for AI agents (Claude Code, Codex, Antigravity, Ollama-driven tools) and humans.
Read this file, then **only** the scoped file for the area you edit — do not load the others.

| You are editing                                    | Also read                                |
| -------------------------------------------------- | ---------------------------------------- |
| `platforms/web/**`                                 | `platforms/web/AGENTS.md`                |
| `platforms/react-native/**`                        | `platforms/react-native/AGENTS.md`       |
| `platforms/ios/**`                                 | `platforms/ios/AGENTS.md`                |
| `shared/**`                                        | `DEVELOPMENT-STANDARDS.md` §2, §9        |
| A **Product** repo (`easy-order`, `easy-meal*`, …) | `docs/ai-rules/easy-ui-consumer.md` only |
| Linking or releasing to Product repos              | `docs/LINKING-GUIDE.md`                  |
| Open-ended design work, previews, Penpot           | `docs/DESIGN-WORKFLOW.md`                |
| Releases, deprecations, breaking changes           | `docs/GOVERNANCE.md`                     |

## Repository map

Three platforms, maintained separately. Each folder holds its own components, previews, tests, README, version and
changelog, and can be opened on its own.

| Folder                    | Package                | Role                                                                |
| ------------------------- | ---------------------- | ------------------------------------------------------------------- |
| `platforms/web/`          | `@nathan115210/web`    | React 19 components (RSC/SSR safe), Storybook on :6006              |
| `platforms/react-native/` | `@nathan115210/native` | React Native components, pure JS/TS, Storybook on :6016             |
| `platforms/ios/`          | `EasyUI` (Swift)       | SwiftUI package and `Gallery.swiftpm`; opens directly in Xcode      |
| `shared/`                 | see below              | Design values and tooling only; never components or component props |

| In `shared/`       | Role                                                                    |
| ------------------ | ----------------------------------------------------------------------- |
| `tokens/`          | Single source of truth: DTCG JSON → Style Dictionary 5 → CSS, RN, Swift |
| `icons/`           | One SVG source → React, React Native (`react-native-svg`), SwiftUI      |
| `codemod/`         | `jscodeshift` transforms for breaking changes                           |
| `dev-tools/`       | Contrast and lint-rule checks, component generator, Figma payload       |
| `storybook-tests/` | Playwright runner (a11y, interactions, visual) for both Storybooks      |

## Golden rules

1. **Tokens flow one way**: edit `shared/tokens/src/**/*.json`, run `pnpm --filter @nathan115210/tokens build`.
   Never hand-edit `dist/` or `platforms/ios/Sources/EasyUITokens/` (generated).
2. **Tier 1 (`palette.*`) never reaches components.** Components use Tier 2 (`--easy-color-*`, `theme.color.*`,
   `EasyColor.*`) or Tier 3 component variables (`--easy-button-*`). A rebrand edits Tier 1 only.
3. **No raw colors or `!important` in components** — enforced by Stylelint (`easy/semantic-color-only`) and ESLint.
4. **Platforms are independent.** Build a component only on the platform that needs it, and work only in that folder.
   Never import from one platform into another, and never add a counterpart nobody asked for. When a component does exist
   elsewhere, reuse its names where they fit the platform; nothing enforces it.
5. **WCAG 2.2 AA in Light and Dark.** New pairings go into `shared/dev-tools/check-contrast.mjs`.
6. **Core has zero product logic or product names** (Code Factory one-way rule: Product → Core).

## Core PR quality gates

- Smallest backwards-compatible API; generic names, no product rules or copy. Exception: stories, previews, docs and
  tests may use food-ordering sample copy ("Salmon bowl"); APIs, defaults and component names may not.
- Semantic tokens only, Light + Dark, WCAG 2.2 AA.
- Unit tests, plus every new variant and state in the platform's preview (Storybook, or the iOS gallery and `#Preview`s).
- `pnpm check` passes in the platform folder; `pnpm before-push-check` when `shared/` changed. Full list of merge
  blockers: `docs/GOVERNANCE.md` §6.
- A changeset (`pnpm changeset`) that names only the packages you changed.

## Commands (pnpm + Turborepo)

Run these inside `platforms/web/`, `platforms/react-native/` or `platforms/ios/`:

| Task                  | Command                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| Preview               | `pnpm dev`                                                                                       |
| New component         | `pnpm gen:component <Name>`                                                                      |
| Local platform checks | `pnpm check` (iOS runs `swift test`. CI also builds EasyUI and EasyUIGallery for iOS Simulator.) |
| One Storybook suite   | `pnpm build:storybook`, then `pnpm test:a11y`, `test:interactions` or `test:visual`              |

Run these in the repo root:

| Task                     | Command                                                       |
| ------------------------ | ------------------------------------------------------------- |
| Install                  | `pnpm install`                                                |
| Preview one platform     | `pnpm dev:web` · `pnpm dev:react-native` · `pnpm dev:ios`     |
| Check one platform       | `pnpm check:web` · `check:react-native` · `check:ios`         |
| Build / test / lint all  | `pnpm build` · `pnpm test` · `pnpm lint`                      |
| Before pushing `shared/` | `pnpm before-push-check`                                      |
| Changelog entry          | `pnpm changeset`                                              |
| Product repo pointer     | `node scripts/sync-feature-repo-rules.mjs <repo> [--dry-run]` |

Visual changes: the PR check `Visual` screenshots base and PR in CI and fails on any diff (report in the
`visual-diff-<platform>` artifact). A human accepts it with the `visual-accepted` label; screenshots are never committed.

## Toolchain exceptions (keep until upstream support lands)

| Exception                                                                            | Reason                                       |
| ------------------------------------------------------------------------------------ | -------------------------------------------- |
| `typescript` → `npm:@typescript/typescript6`; `tsc` from `@typescript/native` (TS 7) | typescript-eslint does not support TS 7      |
| `@babel/core@^7` in `@nathan115210/native`                                           | `@react-native/jest-preset` peer requirement |
| RNTL 14: `render` / `fireEvent` are async                                            | Always `await` them                          |
| No `eslint-plugin-jsx-a11y`                                                          | Supports ESLint 9 at most; axe runs instead  |
| pnpm `allowBuilds` (not `onlyBuiltDependencies`)                                     | pnpm 11+ setting name                        |

## Do not

- Add runtime CSS-in-JS, network calls, global state, or native modules to components.
- Add `any`, `@ts-ignore`, `eslint-disable`, or `--no-verify` to get a build through.
- Change Tier 2 mappings without re-running `pnpm test:contrast` for both modes.
- Stage, commit or push without explicit human approval.
