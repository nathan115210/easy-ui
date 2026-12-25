/**
 * Canonical component contracts. Web and native re-export these arrays; SwiftUI enums must match them case for
 * case (`pnpm --filter @easy-ui/dev-tools check:api-parity`).
 */
export const buttonVariants = ['primary', 'secondary', 'ghost', 'destructive'] as const;
export const buttonSizes = ['small', 'medium', 'large'] as const;
export const badgeTones = ['neutral', 'brand', 'positive', 'warning', 'negative', 'info'] as const;
export const badgeEmphases = ['subtle', 'bold'] as const;
export const cardSurfaces = ['base', 'elevated', 'interactive'] as const;
export const cardPaddings = ['none', 's', 'm', 'l'] as const;
export const dividerOrientations = ['horizontal', 'vertical'] as const;
export const dividerTones = ['subtle', 'default'] as const;

export type ButtonVariant = (typeof buttonVariants)[number];
export type ButtonSize = (typeof buttonSizes)[number];
export type BadgeTone = (typeof badgeTones)[number];
export type BadgeEmphasis = (typeof badgeEmphases)[number];
export type CardSurface = (typeof cardSurfaces)[number];
export type CardPadding = (typeof cardPaddings)[number];
export type DividerOrientation = (typeof dividerOrientations)[number];
export type DividerTone = (typeof dividerTones)[number];

/** Every contract, keyed as `<component>.<prop>` — consumed by the API-parity check. */
export const contracts = {
  'button.variant': buttonVariants,
  'button.size': buttonSizes,
  'badge.tone': badgeTones,
  'badge.emphasis': badgeEmphases,
  'card.surface': cardSurfaces,
  'card.padding': cardPaddings,
  'divider.orientation': dividerOrientations,
  'divider.tone': dividerTones,
} as const;
