import type { HTMLAttributes, Ref } from 'react';

export const dividerOrientations = ['horizontal', 'vertical'] as const;
export const dividerTones = ['subtle', 'default'] as const;

export type DividerOrientation = (typeof dividerOrientations)[number];
export type DividerTone = (typeof dividerTones)[number];

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  /** @default 'horizontal' */
  orientation?: DividerOrientation;
  /** subtle → border-medium, default → border-default. @default 'subtle' */
  tone?: DividerTone;
  /** Purely visual: removed from the accessibility tree. @default false */
  decorative?: boolean;
  ref?: Ref<HTMLElement>;
}
