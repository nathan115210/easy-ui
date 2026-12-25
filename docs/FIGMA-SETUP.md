# Figma Setup — Easy Design System

The Figma side mirrors the code side with exactly **two files**. There is no legacy or deprecated library:
every variable and style maps 1:1 to a token in `packages/tokens/src/`.

```text
Easy Foundation  ──(published library: variables + styles)──▶  Easy Design System
   tokens                                                       components & templates
```

---

## File 1 — `Easy Foundation`

### Pages

| Page                         | Contents                                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `📘 Introduction`            | Purpose, tier model (Primitives → Semantics), how to request a token, link to Storybook                                                                                                     |
| `🌈 Colour`                  | Sections `Tokens` (all primitives + semantics in Light/Dark), `Usage` (do/don't, contrast pairs), `Data viz` (categorical order: brand-50, accent-50, yellow-60, red-50, green-50, grey-50) |
| `🔤 Typography`              | The 15 text styles with specimens, size / line-height table                                                                                                                                 |
| `🔳 Grid & Breakpoints`      | 12-column grid, gaps (12 / 24), breakpoints 414 · 536 · 768 · 1024 · 1200 · 1440 · 1920                                                                                                     |
| `📐 Spacing & Corner radius` | Spacing scale `xxs`–`xxxxl`, radius `xs`–`pill`/`rounded`                                                                                                                                   |
| `📏 Sizing`                  | 44pt touch target, icon sizes 16/20/24/32, button max 343, form max 480                                                                                                                     |
| `🔘 Focus state`             | 2px focus ring, 2px offset, `border-default-focus`, on light/dark/brand surfaces                                                                                                            |
| `📦 Icons`                   | 32px icon grid, keyline shapes, export rules (SVG, `currentColor`)                                                                                                                          |
| `🐌 Motion`                  | Durations (200/400/600ms), easing curves, reduced-motion guidance                                                                                                                           |
| `🏴 Metadata`                | File owner, version, changelog, links to repo tags                                                                                                                                          |

### Variable collections

Create the collections in this order (later collections alias earlier ones):

1. **`Colour - Primitives`** (single mode `Value`, hidden from publishing)
   - Groups: `brand/0…100`, `accent/10…100`, `grey/0…100` + `grey/white`, `green/10…100`, `yellow/10…100`,
     `red/10…100`, `clear/0`, `clear/50`.
   - Values: exactly the hex values in `packages/tokens/src/primitives/colors.json`.
2. **`Colour - Semantics`** (modes `Light`, `Dark`)
   - Groups `background/*`, `text/*`, `icon/*`, `border/*`, each variable aliasing a primitive per mode, exactly as
     `colors.light.json` / `colors.dark.json`.
   - Scope each group (`background` → Frame/Shape fill; `text` → Text fill; `icon` → Shape fill/stroke;
     `border` → Stroke) so designers only see relevant variables.
   - Code syntax (Web): `var(--easy-color-background-brand)`; (iOS): `EasyColor.backgroundBrand`.
3. **`Spacing & Radius`** (single mode) — `space/xxs…xxxxl`, `radius/xs…pill`, `size/touch-target`, `size/icon-*`.
4. **`Typography`** (single mode) — `font-size/*`, `line-height/*`, `font-weight/*`, `font-family/base`.

### Styles

- **15 Text Styles** (bound to the `Typography` variables): `Display/XLarge`, `Display/Medium`, `Display/Small`,
  `Heading/XLarge`, `Heading/Large`, `Heading/Medium`, `Heading/Small`, `Heading/XSmall`, `Body/Medium`,
  `Body/Medium-Strong`, `Body/Medium-Link`, `Body/Small`, `Body/Small-Strong`, `Body/Small-Link`, `Caption`.
- **4 Effect Styles**: `Elevation/sm` (0 0 8), `Elevation/md` (0 4 16), `Elevation/lg` (0 8 24), `Elevation/xl` (0 16 24),
  shadow color `rgba(12, 18, 24, …)`. Dark-mode frames add a 1px `border/elevated` stroke.
- **4 Grid Styles**: `Fluid Mobile` (12 col, gap 12, margin 16), `Fluid Desktop` (12 col, gap 24, margin 24),
  `Fixed Desktop` (12 col, gap 24, 1200 max, centered), `Icon 32` (32×32, 2px padding keyline).

---

## File 2 — `Easy Design System` (Components & Templates)

Enable the `Easy Foundation` library; never detach variables.

### Pages

```text
📘 Introduction        Getting started · Changelog · Component status table
🗍 Templates           Flows · Lists · Forms · Cards · Mobile & Web layouts
___                    (separator)
Badge                  ❖ Badge
Button                 ❖ Button
Card                   ❖ Card
Divider                ❖ Divider
TextField              ❖ TextField
---                    (separator)
🛠 Helpers             Spacers, redlines, annotation kit, a11y annotation (focus order, labels)
🏴 Metadata            Owner, version, release notes
```

### Component pages

Each component page contains one Figma **Section** named `❖ <Component>` holding:

1. The component set with variant properties named exactly like the code props
   (`variant`, `size`, `tone`, `emphasis`, `surface`, `orientation`, `state`).
2. Boolean / instance-swap properties for slots (`leadingIcon`, `trailingIcon`, `leading`, `trailing`).
3. A Light and a Dark frame (switch the `Colour - Semantics` mode on the frame).
4. A usage strip (do / don't) and the a11y annotation (role, label, focus order).

| Component   | Variant properties                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `Button`    | `variant` primary/secondary/ghost/destructive · `size` small/medium/large · `state` default/hover/focus/disabled/loading |
| `TextField` | `state` default/hover/focus/error/disabled · `hint` bool · `leading` bool · `trailing` bool                              |
| `Badge`     | `tone` neutral/brand/positive/warning/negative/info · `emphasis` subtle/bold                                             |
| `Card`      | `surface` base/elevated/interactive · `padding` none/s/m/l                                                               |
| `Divider`   | `orientation` horizontal/vertical · `tone` subtle/default                                                                |

### Component status table (Introduction page)

| Component | Figma | Web | React Native | SwiftUI |
| --------- | ----- | --- | ------------ | ------- |
| Button    | ✅    | ✅  | ✅           | ✅      |
| TextField | ✅    | ✅  | ✅           | ✅      |
| Badge     | ✅    | ✅  | ✅           | ✅      |
| Card      | ✅    | ✅  | ✅           | ✅      |
| Divider   | ✅    | ✅  | ✅           | ✅      |

## Keeping Figma and code in sync

- Token changes start in `packages/tokens/src/*.json`; update the matching Figma variable in the same release.
- Export variables with a DTCG-compatible plugin and diff against the JSON before publishing the library.
- A rebrand changes only `Colour - Primitives` (Figma) and `primitives/colors.json` (code).
