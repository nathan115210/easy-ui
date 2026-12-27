import type { EasyTheme } from '@nathan115210/tokens/native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useStyles } from '../../theme/useStyles';
import type { CardInteractiveProps, CardPadding, CardProps } from './Card.types';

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

const paddingStyle = (theme: EasyTheme, padding: CardPadding = 'm') => {
  const key = PADDING[padding];
  return { padding: key ? theme.space[key] : 0 };
};

export function Card(props: CardProps) {
  const { theme, styles } = useStyles(createStyles);
  if (props.surface === 'interactive') return <InteractiveCard {...props} />;

  const { surface, padding, style, ...rest } = props;
  return (
    <View
      {...rest}
      style={[
        styles.root,
        surface === 'elevated' && styles.elevated,
        paddingStyle(theme, padding),
        style,
      ]}
    />
  );
}

function InteractiveCard({
  surface,
  padding,
  accessibilityRole = 'button',
  disabled = false,
  onFocus,
  onBlur,
  style,
  ...rest
}: CardInteractiveProps) {
  const { theme, styles } = useStyles(createStyles);
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      {...rest}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={({ pressed }) => [
        styles.root,
        styles.interactive,
        paddingStyle(theme, padding),
        pressed && styles.pressed,
        disabled && styles.disabled,
        focused && styles.focused,
        { minHeight: theme.size.touchTarget },
        style,
      ]}
    />
  );
}
