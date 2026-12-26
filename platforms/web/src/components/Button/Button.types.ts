import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

export const buttonSizes = ['small', 'medium', 'large'] as const;
export const buttonVariants = ['primary', 'secondary', 'ghost', 'destructive'] as const;

export type ButtonSize = (typeof buttonSizes)[number];
export type ButtonVariant = (typeof buttonVariants)[number];

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual emphasis. @default 'primary' */
  variant?: ButtonVariant;
  /** Height: small 32px (44px on touch), medium 44px, large 52px. @default 'medium' */
  size?: ButtonSize;
  /** Shows a spinner, announces `loadingLabel`, and ignores clicks while keeping focus. @default false */
  loading?: boolean;
  /** @default false */
  disabled?: boolean;
  /** Stretch to the full container width (the 343px intrinsic cap does not apply). @default false */
  fullWidth?: boolean;
  /**
   * Render the single child element (e.g. a router `<Link>`) with Button styling and behaviour instead of a
   * `<button>`. The child's own children become the label. `disabled`/`loading` map to `aria-disabled` and block
   * activation, because links cannot be natively disabled. @default false
   */
  asChild?: boolean;
  /** Decorative icon before the label (hidden from assistive technology). */
  leadingIcon?: ReactNode;
  /** Decorative icon after the label (hidden from assistive technology). */
  trailingIcon?: ReactNode;
  /** Screen-reader text while loading. @default t('loading', locale) */
  loadingLabel?: string;
  /** Locale for built-in assistive labels (BCP 47). @default 'en' */
  locale?: string;
  ref?: Ref<HTMLButtonElement>;
}
