import type { ReactNode } from 'react';
import type { PressableProps } from 'react-native';

export const buttonSizes = ['small', 'medium', 'large'] as const;
export const buttonVariants = ['primary', 'secondary', 'ghost', 'destructive'] as const;

export type ButtonSize = (typeof buttonSizes)[number];
export type ButtonVariant = (typeof buttonVariants)[number];

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style' | 'disabled'> {
  /** @default 'primary' */
  variant?: ButtonVariant;
  /** small 32pt (44pt hit area), medium 44pt, large 52pt. @default 'medium' */
  size?: ButtonSize;
  /** Shows a spinner and ignores presses while keeping focus; announced as busy. @default false */
  loading?: boolean;
  /** @default false */
  disabled?: boolean;
  /** @default false */
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  children: string;
}
