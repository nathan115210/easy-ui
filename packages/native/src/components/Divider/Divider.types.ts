import type { DividerOrientation, DividerTone } from '@easy-ui/core';
import type { ViewProps } from 'react-native';

export { dividerOrientations, dividerTones } from '@easy-ui/core';
export type { DividerOrientation, DividerTone } from '@easy-ui/core';

export interface DividerProps extends ViewProps {
  /** @default 'horizontal' */
  orientation?: DividerOrientation;
  /** @default 'subtle' */
  tone?: DividerTone;
  /** Hide from assistive technology. @default false */
  decorative?: boolean;
}
