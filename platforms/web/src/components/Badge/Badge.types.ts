import type { HTMLAttributes, ReactNode, Ref } from 'react';

export const badgeEmphases = ['subtle', 'bold'] as const;
export const badgeTones = ['neutral', 'brand', 'positive', 'warning', 'negative', 'info'] as const;

export type BadgeEmphasis = (typeof badgeEmphases)[number];
export type BadgeTone = (typeof badgeTones)[number];

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Meaning of the badge. Always pair with text — never rely on color alone. @default 'neutral' */
  tone?: BadgeTone;
  /** @default 'subtle' */
  emphasis?: BadgeEmphasis;
  /** Decorative icon before the text. */
  icon?: ReactNode;
  children: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}
