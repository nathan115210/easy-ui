import type { BadgeEmphasis, BadgeTone } from '@easy-ui/core';
import type { ReactNode } from 'react';
import type { ViewProps } from 'react-native';

export { badgeEmphases, badgeTones } from '@easy-ui/core';
export type { BadgeEmphasis, BadgeTone } from '@easy-ui/core';

export interface BadgeProps extends ViewProps {
  /** @default 'neutral' */
  tone?: BadgeTone;
  /** @default 'subtle' */
  emphasis?: BadgeEmphasis;
  icon?: ReactNode;
  children: string;
}
