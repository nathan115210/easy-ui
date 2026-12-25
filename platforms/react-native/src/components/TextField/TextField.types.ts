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
  leading?: ReactNode;
  trailing?: ReactNode;
}
