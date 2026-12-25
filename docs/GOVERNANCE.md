# Governance — Easy Design System

How Easy Design System changes, versions and retires APIs while 15+ `easy-*` Feature repos depend on it.

## 1. Ownership

- **Core / UI Team** owns `~/dev/easy-ui`. Feature teams contribute through role-switch PRs
  (`docs/ai-rules/easy-ui-consumer.md` §6) and get the same review bar.
- Every PR runs `pnpm before-push-check` in CI (`.github/workflows/ci.yml`) plus a11y and visual suites.

## 2. Versioning (SemVer, fixed group)

`@easy-ui/tokens`, `@easy-ui/core`, `@easy-ui/web`, `@easy-ui/native`, `@easy-ui/icons` and the `EasyUI` Swift
package share **one version** (Changesets `fixed` group; the Swift mirror is tagged with the same `vX.Y.Z`).

| Change                                                                                                  | Bump  |
| ------------------------------------------------------------------------------------------------------- | ----- |
| Bug fix, visual fix within the same token intent, docs                                                  | patch |
| New component, prop, variant, token, icon, label; deprecation notice                                    | minor |
| Removed/renamed export, prop, token or CSS variable; changed default; Tier 2 remap that changes meaning | major |

Pre-1.0 (`0.x`): a minor bump may contain breaking changes, but the deprecation lifecycle below still applies.

## 3. Deprecation lifecycle

1. **Announce (minor N)** — keep the old API working; mark it:
   - TS: `/** @deprecated Use textOnBrand. Removed in vX. */`
   - CSS/tokens: keep the variable, document it in the changeset and the token's `$description`.
   - Swift: `@available(*, deprecated, renamed: "textOnBrand")`.
   - Provide a codemod in `@easy-ui/codemod` when the migration is mechanical.
2. **Grace period** — at least one minor release **and** 30 days, so every Feature repo can run the codemod.
3. **Remove (next major)** — the changeset lists the codemod command and manual steps.

Tokens are never silently remapped: a Tier 2 change that alters meaning is a new token plus deprecation of the old.

## 4. Codemods

- Location: `packages/codemod/transforms/<name>.ts`, one transform per breaking change, named after the change
  (`text-inverted-to-on`).
- Each transform has fixture tests (`__testfixtures__/<name>.input.tsx` / `.output.tsx`) run by Vitest.
- Transforms are idempotent and only touch what they can identify unambiguously; everything else is reported.
- Run in a Feature repo: `npx @easy-ui/codemod <transform> <path> [--dry]`, review the diff, run that repo's tests.

## 5. Rollout across Feature repos

1. Release Easy Design System (Changesets PR → tag `vX.Y.Z` → npm publish + Swift mirror sync).
2. In each Feature repo: bump `@easy-ui/*` together (never mix versions), run listed codemods, fix deprecation
   warnings, run its visual tests.
3. Majors: upgrade one pilot repo first; roll out to the rest after it ships.

## 6. Quality gates (merge blockers)

| Gate                                                        | Command              |
| ----------------------------------------------------------- | -------------------- |
| Lint (ESLint, Stylelint semantic colors, Prettier)          | `pnpm lint`          |
| Unit tests (Vitest, Jest), contrast, lint rules, API parity | `pnpm test`          |
| Package exports (publint, attw, size-limit)                 | `pnpm check:exports` |
| Accessibility (axe WCAG 2.2 AA + target size)               | `pnpm test:a11y`     |
| Visual diff vs base (accept with `visual-accepted` label)   | CI `Visual` workflow |
| Swift                                                       | `pnpm test:swift`    |
