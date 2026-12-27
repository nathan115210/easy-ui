# EasyUI

SwiftUI components for iOS 17 and macOS 14 or later.

## Use

```swift
// Package.swift: products "EasyUI" and, for icons, "EasyUIIcons"
.package(url: "https://github.com/<org>/easy-ui-swift.git", from: "0.1.0")
```

```swift
import EasyUI

EasyButton("Save", variant: .primary) { save() }
Text("Today").easyTextStyle(.headingLarge).foregroundStyle(EasyColor.textDefault)
```

Colors follow Light and Dark automatically. A card with an `action` is a button: `EasyCard(action: open) { … }`.

## Develop

1. Drag this folder into Xcode (or run `xed .`).
2. Add `Sources/EasyUI/Easy<Name>.swift`, ending with Light and Dark `#Preview`s.
3. Run the tests with ⌘U.

To see every component in the Simulator, open `Gallery.swiftpm` in Xcode and run it. With Node and `pnpm install`:

| Task                 | Command                     |
| -------------------- | --------------------------- |
| Gallery in Simulator | `pnpm dev`                  |
| New component        | `pnpm gen:component <Name>` |
| Tests                | `pnpm check`                |
| Changelog entry      | `pnpm changeset`            |

`Sources/EasyUITokens` and `Sources/EasyUIIcons` are generated from `shared/`; do not edit them.

Conventions: [AGENTS.md](AGENTS.md). Releases are listed in `CHANGELOG.md`, created by the first release.
