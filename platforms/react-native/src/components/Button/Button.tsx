import type { EasyTheme } from '@easy-ui/tokens/native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useStyles } from '../../theme/useStyles';
import type { ButtonProps, ButtonSize, ButtonVariant } from './Button.types';

const HEIGHT: Record<ButtonSize, number> = { small: 32, medium: 44, large: 52 };

function palette(theme: EasyTheme, variant: ButtonVariant) {
  const { background, text, border } = theme.color;
  switch (variant) {
    case 'primary':
      return {
        bg: background.brand,
        bgPressed: background.brandHover,
        fg: text.onBrand,
        border: background.brand,
        borderPressed: background.brandHover,
      };
    case 'secondary':
      return {
        bg: background.default,
        bgPressed: background.defaultHover,
        fg: text.brand,
        border: border.brand,
        borderPressed: border.brandHover,
      };
    case 'ghost':
      return {
        bg: background.default,
        bgPressed: background.defaultHover,
        fg: text.brand,
        border: background.default,
        borderPressed: background.defaultHover,
      };
    case 'destructive':
      return {
        bg: background.alertBold,
        bgPressed: background.alertBoldHover,
        fg: text.onAlertBold,
        border: background.alertBold,
        borderPressed: background.alertBoldHover,
      };
  }
}

const createStyles = (theme: EasyTheme) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.space.s,
      maxWidth: theme.size.buttonMaxWidth,
      borderWidth: theme.size.borderWidthDefault,
      borderRadius: theme.radius.default,
    },
    fullWidth: { alignSelf: 'stretch', width: '100%' },
    label: { ...theme.typography.bodyMediumStrong },
    labelSmall: { ...theme.typography.bodySmallStrong },
    focused: {
      outlineWidth: theme.focus.ringWidth,
      outlineOffset: theme.focus.ringOffset,
      outlineStyle: 'solid',
      outlineColor: theme.color.border.defaultFocus,
    },
    icon: {
      width: theme.size.iconM,
      height: theme.size.iconM,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

export function Button({
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  children,
  onPress,
  onFocus,
  onBlur,
  accessibilityLabel,
  ...rest
}: ButtonProps) {
  const { theme, styles } = useStyles(createStyles);
  const [focused, setFocused] = useState(false);
  const colors = palette(theme, variant);
  const inactive = disabled || loading;
  const height = HEIGHT[size];
  // Small buttons keep a 44pt touch target through hitSlop.
  const slop = Math.max(0, (theme.size.touchTarget - height) / 2);
  const fg = disabled ? theme.color.text.defaultDisabled : colors.fg;

  return (
    <Pressable
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? children}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      hitSlop={slop}
      onPress={onPress}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: height,
          paddingHorizontal:
            size === 'small' ? theme.space.m : size === 'large' ? theme.space.xl : theme.space.l,
          backgroundColor: disabled
            ? variant === 'ghost'
              ? theme.color.background.default
              : theme.color.background.defaultDisabled
            : pressed
              ? colors.bgPressed
              : colors.bg,
          borderColor: disabled
            ? variant === 'ghost'
              ? theme.color.background.default
              : theme.color.background.defaultDisabled
            : pressed
              ? colors.borderPressed
              : colors.border,
        },
        fullWidth && styles.fullWidth,
        focused && styles.focused,
      ]}
    >
      {loading ? (
        <ActivityIndicator testID="easy-button-spinner" size="small" color={fg} />
      ) : (
        leadingIcon && (
          <View
            style={styles.icon}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            {leadingIcon}
          </View>
        )
      )}
      <Text
        style={[size === 'small' ? styles.labelSmall : styles.label, { color: fg }]}
        numberOfLines={1}
      >
        {children}
      </Text>
      {trailingIcon && !loading && (
        <View
          style={styles.icon}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          {trailingIcon}
        </View>
      )}
    </Pressable>
  );
}
