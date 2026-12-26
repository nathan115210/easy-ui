import type { EasyTheme } from '@nathan115210/tokens/native';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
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
    messagesEmpty: { marginTop: -theme.space.xs },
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
  requiredLabel = 'required',
  errorLabel = 'Error',
  onFocus,
  onBlur,
  accessibilityLabel,
  accessibilityHint,
  ...rest
}: TextFieldProps) {
  const { theme, styles } = useStyles(createStyles);
  const [focused, setFocused] = useState(false);
  // The visible label is hidden from AT and repeated on the input, so VoiceOver/TalkBack focus one element.
  // VoiceOver reads label → value → hint; the hint carries helper and error text (aria-describedby equivalent).
  const a11yHint =
    [accessibilityHint, hint, error && `${errorLabel}: ${error}`].filter(Boolean).join('. ') ||
    undefined;

  // iOS has no live regions. Like a live region, this stays silent for an error that is there from the start.
  const lastError = useRef(error);
  useEffect(() => {
    if (error === lastError.current) return;
    lastError.current = error;
    if (error && Platform.OS === 'ios')
      AccessibilityInfo.announceForAccessibility(`${errorLabel}: ${error}`);
  }, [error, errorLabel]);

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
          focused && styles.controlFocused,
          error ? styles.controlInvalid : null, // after focused: the ring shows focus, the border stays red
          disabled && styles.controlDisabled,
        ]}
      >
        {leading && <View style={styles.slot}>{leading}</View>}
        <TextInput
          {...rest}
          accessibilityLabel={
            accessibilityLabel ?? (required ? `${label}, ${requiredLabel}` : label)
          }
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
      {/* Always mounted: TalkBack only announces changes inside a live region it already knows. */}
      <View accessibilityLiveRegion="polite" style={!error && styles.messagesEmpty}>
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
    </View>
  );
}
