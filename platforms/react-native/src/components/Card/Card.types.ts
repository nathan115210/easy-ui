import type { ReactNode } from 'react';
import type { AccessibilityRole, GestureResponderEvent, ViewProps } from 'react-native';

export const cardPaddings = ['none', 's', 'm', 'l'] as const;
export const cardSurfaces = ['base', 'elevated', 'interactive'] as const;

export type CardPadding = (typeof cardPaddings)[number];
export type CardSurface = (typeof cardSurfaces)[number];

export interface CardProps extends ViewProps {
  /** @default 'base' */
  surface?: CardSurface;
  /** s 8 · m 16 · l 24. @default 'm' */
  padding?: CardPadding;
  /** Required for `interactive`. */
  onPress?: (event: GestureResponderEvent) => void;
  /** `button` by default; use `link` for navigation. */
  accessibilityRole?: AccessibilityRole;
  /** @default false */
  disabled?: boolean;
  children?: ReactNode;
}
