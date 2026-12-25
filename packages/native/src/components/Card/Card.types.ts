import type { CardPadding, CardSurface } from '@easy-ui/core';
import type { ReactNode } from 'react';
import type { AccessibilityRole, GestureResponderEvent, ViewProps } from 'react-native';

export { cardPaddings, cardSurfaces } from '@easy-ui/core';
export type { CardPadding, CardSurface } from '@easy-ui/core';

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
