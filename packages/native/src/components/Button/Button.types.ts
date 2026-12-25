import type { ButtonSize, ButtonVariant } from '@easy-ui/core';
import type { ReactNode } from 'react';
import type { PressableProps } from 'react-native';

export { buttonSizes, buttonVariants } from '@easy-ui/core';
export type { ButtonSize, ButtonVariant } from '@easy-ui/core';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style' | 'disabled'> {
  /** @default 'primary' */
  variant?: ButtonVariant;
  /** small 32pt (44pt hit area), medium 44pt, large 52pt. @default 'medium' */
  size?: ButtonSize;
  /** Shows a spinner and ignores presses; announced as busy. @default false */
  loading?: boolean;
  /** @default false */
  disabled?: boolean;
  /** @default false */
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  children: string;
}
