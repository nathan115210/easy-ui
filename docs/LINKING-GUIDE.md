# Linking Guide — consuming `easy-ui` from a Feature repo

| Mode                   | When                                  | May reach `master`/`main` |
| ---------------------- | ------------------------------------- | ------------------------- |
| 1. Local link          | Trying an unreleased `easy-ui` change | **Never**                 |
| 2. Snapshot or release | Pull requests and production          | Released versions only    |

All `@easy-ui/*` packages share one version. Always link or upgrade them together.

## 1. Local iteration

### npm packages (Web and React Native)

`@easy-ui/web` and `@easy-ui/native` depend on `@easy-ui/core` and `@easy-ui/tokens`. pnpm therefore needs
**`overrides` for those two in both options below**; without them the install fails, because pnpm looks for them in the
registry or the workspace.

The examples use web; for React Native replace `web` with `native`. `@easy-ui/icons` has no `@easy-ui` dependencies and
can be linked on its own.

#### Option A — `yalc` (recommended)

Copies the built packages into the app instead of symlinking, which avoids the symlink problems of Metro and Next.js.

1. In `easy-ui`, build and publish to the local yalc store:

   ```bash
   pnpm build
   for p in tokens core web; do (cd packages/$p && npx yalc publish); done
   ```

2. In the Feature repo:

   ```bash
   npx yalc add @easy-ui/tokens @easy-ui/core @easy-ui/web
   ```

3. Add the overrides to the Feature repo's `package.json` (pnpm 10; from pnpm 11, put `overrides` in
   `pnpm-workspace.yaml`), then run `pnpm install`:

   ```json
   {
     "pnpm": {
       "overrides": {
         "@easy-ui/core": "file:.yalc/@easy-ui/core",
         "@easy-ui/tokens": "file:.yalc/@easy-ui/tokens"
       }
     }
   }
   ```

4. After each `easy-ui` change, repeat step 1, then run `npx yalc update && pnpm install` in the Feature repo. Without
   the `pnpm install`, `@easy-ui/web` keeps using the old `core` and `tokens`.

Add `.yalc/` and `yalc.lock` to the Feature repo's `.gitignore`.

#### Option B — `file:` paths

No extra tool. Run `pnpm build` in `easy-ui` first, and `pnpm install` in the Feature repo after each rebuild.

```json
{
  "dependencies": { "@easy-ui/web": "file:../easy-ui/packages/web" },
  "pnpm": {
    "overrides": {
      "@easy-ui/core": "file:../easy-ui/packages/core",
      "@easy-ui/tokens": "file:../easy-ui/packages/tokens"
    }
  }
}
```

### SwiftUI

```swift
.package(path: "../easy-ui/packages/swiftui")
// A local package is identified by its folder name:
.product(name: "EasyUI", package: "swiftui") // released version: package: "easy-ui-swift"
```

In an Xcode project, use **Add Package Dependencies → Add Local…** and pick the same folder.

### Undo the link

1. `npx yalc remove --all` (option A), or restore the version in `dependencies` (option B).
2. Delete the `@easy-ui/*` overrides, or the local SwiftPM path.
3. Run `pnpm install` and check that `git diff` shows no local path.

## 2. Keep local links off `master`

A local path only exists on one machine, so a pushed link breaks CI and everyone else's install. Add this check to the
Feature repo's `.husky/pre-push`, and run the same command in CI, where `--no-verify` cannot skip it:

```sh
if git grep -nE '\.yalc/|file:[^"]*easy-ui/|\.\./easy-ui/packages/swiftui' HEAD -- \
  package.json pnpm-lock.yaml pnpm-workspace.yaml package-lock.json ':(glob)**/Package.swift' ':(glob)**/*.pbxproj'
then
  echo "Local easy-ui link found. Undo it before pushing: easy-ui/docs/LINKING-GUIDE.md" >&2
  exit 1
fi
```

It checks the commit, not the working tree, so an uncommitted link does not block a push.

## 3. Pull requests and production

> **Not available yet:** the `@easy-ui/*` packages are not published to a registry, and this repo has no publish
> workflow. Until a registry is chosen, Feature repos can only use local links. The commands below are the target flow.

### npm packages

- **Snapshot**, to test an `easy-ui` PR in a Feature PR. Run on the `easy-ui` branch and do not commit the version
  changes it makes:

  ```bash
  pnpm changeset version --snapshot pr-123
  pnpm build
  pnpm changeset publish --tag pr-123 --no-git-tag
  ```

  Install the exact version it prints. Replace it with a release before merging the Feature PR.

- **Release**: merge the Changesets version changes, tag `vX.Y.Z` and publish, as described in
  [GOVERNANCE.md](GOVERNANCE.md) §5. Then bump all `@easy-ui/*` packages together in the Feature repo.

### SwiftPM

The tag `vX.Y.Z` triggers `.github/workflows/sync-swift-mirror.yml`, which pushes the package and the tag to the
`easy-ui-swift` mirror. Apps depend on the mirror:

```swift
.package(url: "https://github.com/<org>/easy-ui-swift.git", from: "X.Y.Z")
```
