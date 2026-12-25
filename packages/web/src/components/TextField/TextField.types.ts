import type { InputHTMLAttributes, ReactNode, Ref } from 'react';

export interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'children'
> {
  /** Visible label (required — never rely on placeholder). */
  label: string;
  /** Helper text below the field, linked via aria-describedby. */
  hint?: string;
  /** Error message. When set the field is aria-invalid and the message is linked via aria-describedby. */
  error?: string;
  /** @default false */
  disabled?: boolean;
  /** @default false */
  required?: boolean;
  /** Content before the input (icon, prefix such as "SEK"). */
  leading?: ReactNode;
  /** Content after the input (icon, unit, clear button). */
  trailing?: ReactNode;
  /** Class for the outer wrapper. */
  className?: string;
  /** Locale for built-in assistive labels (BCP 47). @default 'en' */
  locale?: string;
  ref?: Ref<HTMLInputElement>;
}
