import type { ViewProps } from 'react-native';

export const dividerOrientations = ['horizontal', 'vertical'] as const;
export const dividerTones = ['subtle', 'default'] as const;

export type DividerOrientation = (typeof dividerOrientations)[number];
export type DividerTone = (typeof dividerTones)[number];

export interface DividerProps extends ViewProps {
  /** @default 'horizontal' */
  orientation?: DividerOrientation;
  /** @default 'subtle' */
  tone?: DividerTone;
  /** Hide from assistive technology. @default false */
  decorative?: boolean;
}
