import type { ReactNode } from 'react';
import type {
  AccessibilityRole,
  GestureResponderEvent,
  PressableProps,
  ViewProps,
} from 'react-native';

export const cardPaddings = ['none', 's', 'm', 'l'] as const;
export const cardSurfaces = ['base', 'elevated', 'interactive'] as const;

export type CardPadding = (typeof cardPaddings)[number];
export type CardSurface = (typeof cardSurfaces)[number];

interface CardCommonProps extends ViewProps {
  /** s 8 · m 16 · l 24. @default 'm' */
  padding?: CardPadding;
  children?: ReactNode;
}

/** Static container (`base` / `elevated`). */
export interface CardStaticProps extends CardCommonProps {
  /** @default 'base' */
  surface?: 'base' | 'elevated';
  onPress?: undefined;
  disabled?: undefined;
}

/** Pressable card. */
export interface CardInteractiveProps
  extends CardCommonProps, Pick<PressableProps, 'onFocus' | 'onBlur'> {
  surface: 'interactive';
  onPress: (event: GestureResponderEvent) => void;
  /** `button` by default; use `link` for navigation. */
  accessibilityRole?: AccessibilityRole;
  /** @default false */
  disabled?: boolean;
}

export type CardProps = CardStaticProps | CardInteractiveProps;
