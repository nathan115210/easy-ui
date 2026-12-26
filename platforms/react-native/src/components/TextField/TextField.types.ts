import type { ReactNode } from 'react';
import type { TextInputProps } from 'react-native';

export interface TextFieldProps extends Omit<TextInputProps, 'editable' | 'style'> {
  /** Visible label (required). */
  label: string;
  /** Helper text, read by VoiceOver/TalkBack as the accessibility hint. */
  hint?: string;
  /** Error message. Announced politely and appended to the accessibility hint. */
  error?: string;
  /** @default false */
  disabled?: boolean;
  /** @default false */
  required?: boolean;
  /** Word that VoiceOver/TalkBack read after the label of a required field. Translate it. @default 'required' */
  requiredLabel?: string;
  /** Word that VoiceOver/TalkBack read before the error. Translate it. @default 'Error' */
  errorLabel?: string;
  leading?: ReactNode;
  /** Not connected to the input for screen readers: put a unit in `label` or `hint` too, e.g. "Maximum price (SEK)". */
  trailing?: ReactNode;
}
