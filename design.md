# Easy UI

Use the released components for the target platform. Follow the [consumer guide](docs/ai-rules/easy-ui-consumer.md) for missing components and the [design workflow](docs/DESIGN-WORKFLOW.md) for Penpot sign-off and review.

## Visual style

Use [semantic tokens](shared/tokens/src/semantics/) for [Light](shared/tokens/src/semantics/colors.light.json) and [Dark](shared/tokens/src/semantics/colors.dark.json) colors and [typography](shared/tokens/src/semantics/typography.semantic.json). Check WCAG 2.2 AA in both themes.

## Components and interactions

- [Web](platforms/web/README.md) follows the system theme with `easy-enable-dark-mode` or sets `data-theme` explicitly. Use [Button](platforms/web/stories/components/Button.stories.tsx) for actions and an [interactive Card](platforms/web/stories/components/Card.stories.tsx) with `href` for navigation. Check keyboard focus and disabled and loading states in Storybook.
- [React Native](platforms/react-native/README.md) uses `ThemeProvider` with system, light or dark mode. Use [Button](platforms/react-native/stories/Button.stories.tsx) with `onPress` for actions. Check [Card](platforms/react-native/stories/Card.stories.tsx) and [TextField](platforms/react-native/stories/TextField.stories.tsx) in Storybook and verify touch and screen reader behavior on a device.
- [iOS](platforms/ios/README.md) follows the system appearance. Use `EasyButton` for actions and `EasyCard(action:)` for a tappable card. Check variants, disabled states and text entry in the [SwiftUI gallery](platforms/ios/Gallery.swiftpm/Sources/GalleryApp.swift).
