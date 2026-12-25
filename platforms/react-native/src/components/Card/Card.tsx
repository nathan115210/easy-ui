import type { EasyTheme } from '@easy-ui/tokens/native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useStyles } from '../../theme/useStyles';
import type { CardPadding, CardProps } from './Card.types';

const createStyles = (theme: EasyTheme) =>
  StyleSheet.create({
    root: {
      borderWidth: theme.size.borderWidthDefault,
      borderRadius: theme.radius.m,
      borderColor: theme.color.border.medium,
      backgroundColor: theme.color.background.elevated,
    },
    elevated: { borderColor: theme.color.border.elevated, boxShadow: theme.elevation.md.boxShadow },
    interactive: {
      borderColor: theme.color.border.elevated,
      boxShadow: theme.elevation.sm.boxShadow,
    },
    pressed: {
      backgroundColor: theme.color.background.mediumSelected,
      boxShadow: theme.elevation.lg.boxShadow,
    },
    disabled: { backgroundColor: theme.color.background.defaultDisabled, boxShadow: 'none' },
    focused: {
      outlineWidth: theme.focus.ringWidth,
      outlineOffset: theme.focus.ringOffset,
      outlineStyle: 'solid',
      outlineColor: theme.color.border.defaultFocus,
    },
  });

const PADDING: Record<CardPadding, keyof EasyTheme['space'] | null> = {
  none: null,
  s: 's',
  m: 'l',
  l: 'xl',
};

export function Card({
  surface = 'base',
  padding = 'm',
  onPress,
  accessibilityRole,
  disabled = false,
  style,
  children,
  ...rest
}: CardProps) {
  const { theme, styles } = useStyles(createStyles);
  const [focused, setFocused] = useState(false);
  const key = PADDING[padding];
  const paddingStyle = { padding: key ? theme.space[key] : 0 };

  if (surface === 'interactive') {
    return (
      <Pressable
        {...rest}
        accessibilityRole={accessibilityRole ?? 'button'}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={({ pressed }) => [
          styles.root,
          styles.interactive,
          paddingStyle,
          pressed && styles.pressed,
          disabled && styles.disabled,
          focused && styles.focused,
          { minHeight: theme.size.touchTarget },
          typeof style === 'function' ? undefined : style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View
      {...rest}
      style={[styles.root, surface === 'elevated' && styles.elevated, paddingStyle, style]}
    >
      {children}
    </View>
  );
}
