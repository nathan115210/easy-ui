import type { HTMLAttributes, Ref } from 'react';

import type { DividerOrientation, DividerTone } from '@easy-ui/core';

export { dividerOrientations, dividerTones } from '@easy-ui/core';
export type { DividerOrientation, DividerTone } from '@easy-ui/core';

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  /** @default 'horizontal' */
  orientation?: DividerOrientation;
  /** subtle → border-medium, default → border-default. @default 'subtle' */
  tone?: DividerTone;
  /** Purely visual: removed from the accessibility tree. @default false */
  decorative?: boolean;
  ref?: Ref<HTMLElement>;
}
