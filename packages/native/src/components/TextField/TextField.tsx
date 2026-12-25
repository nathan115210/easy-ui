import type { EasyTheme } from '@easy-ui/tokens/native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useStyles } from '../../theme/useStyles';
import type { TextFieldProps } from './TextField.types';

const createStyles = (theme: EasyTheme) =>
  StyleSheet.create({
    root: { gap: theme.space.xs, maxWidth: theme.size.formMaxWidth, alignSelf: 'stretch' },
    label: { ...theme.typography.bodySmallStrong, color: theme.color.text.default },
    labelDisabled: { color: theme.color.text.defaultDisabled },
    required: { color: theme.color.text.negative },
    control: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.space.s,
      minHeight: theme.size.touchTarget,
      paddingHorizontal: theme.space.m,
      borderWidth: theme.size.borderWidthDefault,
      borderRadius: theme.radius.default,
      borderColor: theme.color.border.default,
      backgroundColor: theme.color.background.elevated,
    },
    controlFocused: {
      borderColor: theme.color.border.defaultFocus,
      outlineWidth: theme.focus.ringWidth,
      outlineOffset: theme.focus.ringOffset,
      outlineStyle: 'solid',
      outlineColor: theme.color.border.defaultFocus,
    },
    controlInvalid: { borderColor: theme.color.border.negative },
    controlDisabled: {
      borderColor: theme.color.border.defaultDisabled,
      backgroundColor: theme.color.background.defaultDisabled,
    },
    input: {
      flex: 1,
      ...theme.typography.bodyMedium,
      paddingVertical: theme.space.s,
      color: theme.color.text.default,
    },
    inputDisabled: { color: theme.color.text.defaultDisabled },
    slot: { alignItems: 'center', justifyContent: 'center' },
    hint: { ...theme.typography.bodySmall, color: theme.color.text.medium },
    error: { ...theme.typography.bodySmall, color: theme.color.text.negative },
  });

export function TextField({
  label,
  hint,
  error,
  disabled = false,
  required = false,
  leading,
  trailing,
  onFocus,
  onBlur,
  accessibilityHint,
  ...rest
}: TextFieldProps) {
  const { theme, styles } = useStyles(createStyles);
  const [focused, setFocused] = useState(false);
  // The visible label is hidden from AT and repeated on the input, so VoiceOver/TalkBack focus one element.
  // VoiceOver reads label → value → hint; the hint carries helper and error text (aria-describedby equivalent).
  const a11yHint =
    [accessibilityHint, hint, error && `Error: ${error}`].filter(Boolean).join('. ') || undefined;

  return (
    <View style={styles.root}>
      <Text
        importantForAccessibility="no"
        accessibilityElementsHidden
        style={[styles.label, disabled && styles.labelDisabled]}
      >
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <View
        style={[
          styles.control,
          error ? styles.controlInvalid : null,
          focused && styles.controlFocused,
          disabled && styles.controlDisabled,
        ]}
      >
        {leading && <View style={styles.slot}>{leading}</View>}
        <TextInput
          {...rest}
          accessibilityLabel={required ? `${label}, required` : label}
          accessibilityHint={a11yHint}
          accessibilityState={{ disabled }}
          editable={!disabled}
          placeholderTextColor={theme.color.text.medium}
          style={[styles.input, disabled && styles.inputDisabled]}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        {trailing && <View style={styles.slot}>{trailing}</View>}
      </View>
      {hint && <Text style={styles.hint}>{hint}</Text>}
      {error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}
