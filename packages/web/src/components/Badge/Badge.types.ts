import type { HTMLAttributes, ReactNode, Ref } from 'react';

import type { BadgeEmphasis, BadgeTone } from '@easy-ui/core';

export { badgeEmphases, badgeTones } from '@easy-ui/core';
export type { BadgeEmphasis, BadgeTone } from '@easy-ui/core';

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
