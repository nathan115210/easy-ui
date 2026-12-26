import type { ReactNode } from 'react';
import type { ViewProps } from 'react-native';

export const badgeEmphases = ['subtle', 'bold'] as const;
export const badgeTones = ['neutral', 'brand', 'positive', 'warning', 'negative', 'info'] as const;

export type BadgeEmphasis = (typeof badgeEmphases)[number];
export type BadgeTone = (typeof badgeTones)[number];

export interface BadgeProps extends ViewProps {
  /** @default 'neutral' */
  tone?: BadgeTone;
  /** @default 'subtle' */
  emphasis?: BadgeEmphasis;
  icon?: ReactNode;
  children: string;
}
