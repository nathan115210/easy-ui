import type { EasyTheme } from '@nathan115210/tokens/native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useStyles } from '../../theme/useStyles';
import type { ButtonProps, ButtonSize, ButtonVariant } from './Button.types';

const minHeight = ({ size, space }: EasyTheme): Record<ButtonSize, number> => ({
  small: space.xxl,
  medium: size.touchTarget,
  large: size.touchTarget + space.s,
});

/** A loading button swallows every press. */
const NO_PRESS = {
  onPress: undefined,
  onPressIn: undefined,
  onPressOut: undefined,
  onLongPress: undefined,
};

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
      paddingVertical: theme.space.xs,
      borderWidth: theme.size.borderWidthDefault,
      borderRadius: theme.radius.default,
    },
    fullWidth: { alignSelf: 'stretch', width: '100%' },
    label: { ...theme.typography.bodyMediumStrong, flexShrink: 1, textAlign: 'center' },
    labelSmall: { ...theme.typography.bodySmallStrong, flexShrink: 1, textAlign: 'center' },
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
  onFocus,
  onBlur,
  accessibilityLabel,
  ...rest
}: ButtonProps) {
  const { theme, styles } = useStyles(createStyles);
  const [focused, setFocused] = useState(false);
  const colors = palette(theme, variant);
  const height = minHeight(theme)[size];
  // Small buttons keep a 44pt touch target through hitSlop.
  const slop = Math.max(0, (theme.size.touchTarget - height) / 2);
  const fg = disabled ? theme.color.text.defaultDisabled : colors.fg;

  return (
    <Pressable
      {...rest}
      {...(loading && NO_PRESS)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? children}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      // Not set while loading: a natively disabled view loses keyboard focus, and false would reset the state above.
      disabled={disabled || undefined}
      hitSlop={slop}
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
            : pressed && !loading
              ? colors.bgPressed
              : colors.bg,
          borderColor: disabled
            ? variant === 'ghost'
              ? theme.color.background.default
              : theme.color.background.defaultDisabled
            : pressed && !loading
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
      <Text style={[size === 'small' ? styles.labelSmall : styles.label, { color: fg }]}>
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
