import type { InputHTMLAttributes, ReactNode, Ref } from 'react';

export interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'children'
> {
  /** Visible label (required — never rely on placeholder). */
  label: string;
  /** Helper text below the field, linked via aria-describedby. */
  hint?: string;
  /**
   * Error message. When set the field is aria-invalid, and the message is linked via aria-describedby and announced
   * when it appears or changes.
   */
  error?: string;
  /** @default false */
  disabled?: boolean;
  /** @default false */
  required?: boolean;
  /** Content before the input, such as an icon. It is not part of the accessible name: see `trailing`. */
  leading?: ReactNode;
  /**
   * Content after the input (icon, unit, clear button). Screen readers do not connect it to the input, so also put
   * a unit in `label` or `hint`, e.g. "Maximum price (SEK)".
   */
  trailing?: ReactNode;
  /** Class for the outer wrapper. */
  className?: string;
  /** Locale for built-in assistive labels (BCP 47). @default 'en' */
  locale?: string;
  ref?: Ref<HTMLInputElement>;
}
