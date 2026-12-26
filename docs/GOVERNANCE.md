# Governance — Easy Design System

How Easy Design System changes, versions and retires APIs, so `easy-*` Feature repos can depend on it safely.

## 1. Ownership

- **Core / UI Team** owns `~/dev/easy-ui`. Feature teams contribute through role-switch PRs
  (`docs/ai-rules/easy-ui-consumer.md` §6) and get the same review bar.
- CI (`.github/workflows/ci.yml`) checks `shared`, `web`, `react-native` and `ios` in separate jobs; `visual.yml` compares
  screenshots of both Storybooks.

## 2. Versioning (SemVer, per package)

`@nathan115210/web`, `@nathan115210/native`, `@nathan115210/ios`, `@nathan115210/tokens`, `@nathan115210/icons` and `@nathan115210/codemod` each have
their **own version and changelog**. A changeset names only the packages it changes: upgrading React Native touches
`@nathan115210/native` and nothing else.

- Every `tokens` release also gives `web`, `native` and `ios` a patch release, and every `icons` release gives `ios` one,
  because those packages ship a copy of the values. Changesets does this through `updateInternalDependents: "always"` in
  `.changeset/config.json`. The option is marked experimental: check it again when upgrading `@changesets/cli`.
- `@nathan115210/ios` is private and never published to npm. It carries the version and changelog of the Swift package.

| Change                                                                                                  | Bump  |
| ------------------------------------------------------------------------------------------------------- | ----- |
| Bug fix, visual fix within the same token intent, docs                                                  | patch |
| New component, prop, variant, token, icon, label; deprecation notice                                    | minor |
| Removed/renamed export, prop, token or CSS variable; changed default; Tier 2 remap that changes meaning | major |

Pre-1.0 (`0.x`): a minor bump may contain breaking changes, but the deprecation lifecycle below still applies.

## 3. Deprecation lifecycle

1. **Announce (minor N)** — keep the old API working; mark it:
   - TS API: `/** @deprecated Use textOnBrand. Removed in vX. */`
   - Tokens: keep the token and set `"$deprecated": "Use text-on-brand."` in its JSON. The build writes the TS and Swift
     annotations. Document it in the changeset.
   - Swift API: `@available(*, deprecated, renamed: "textOnBrand")`.
   - Provide a codemod in `@nathan115210/codemod` when the migration is mechanical.
2. **Grace period** — at least one minor release **and** 30 days, so every Feature repo can run the codemod.
3. **Remove (next major)** — the changeset lists the codemod command and manual steps.

Tokens are never silently remapped: a Tier 2 change that alters meaning is a new token plus deprecation of the old.

## 4. Codemods

- Location: `shared/codemod/transforms/<name>.js`, one transform per breaking change, named after the change
  (`text-inverted-to-on`).
- Each transform has fixture tests (`__testfixtures__/<name>.input.tsx` / `.output.tsx`) run by Vitest.
- Transforms are idempotent and only touch what they can identify unambiguously; everything else is reported.
- Run in a Feature repo: `node ~/dev/easy-ui/shared/codemod/bin/cli.js <transform> <path> [--dry]`, review the diff, run that repo's tests.

## 5. Rollout across Feature repos

1. Release Easy Design System (Changesets PR → npm publish; for iOS, tag `ios-vX.Y.Z` on `master` with the version in
   `platforms/ios/package.json` → Swift mirror sync, which runs `swift test` first).
2. In each Feature repo: bump the packages it uses, run listed codemods, fix deprecation
   warnings, run its visual tests.
3. Majors: upgrade one pilot repo first; roll out to the rest after it ships.

## 6. Quality gates (merge blockers)

| Gate                                                               | Command                                   |
| ------------------------------------------------------------------ | ----------------------------------------- |
| Lint (ESLint, Stylelint semantic colors, Prettier)                 | `pnpm lint`                               |
| Unit tests (Vitest, Jest), contrast, lint rules                    | `pnpm test`                               |
| Package exports (publint, attw, size-limit)                        | `pnpm check:exports`                      |
| Accessibility (axe, target size, 320px + 200% text, forced colors) | `pnpm check` in the platform folder       |
| Visual diff vs base (accept with `visual-accepted` label)          | CI `Visual` workflow                      |
| Generated Swift matches `shared/`                                  | CI `shared` job                           |
| Swift, and the iOS Gallery builds                                  | `swift test --package-path platforms/ios` |
