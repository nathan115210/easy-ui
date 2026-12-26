import type { EasyTheme } from '@nathan115210/tokens/native';
import { StyleSheet, Text, View } from 'react-native';
import { useStyles } from '../../theme/useStyles';
import type { BadgeEmphasis, BadgeProps, BadgeTone } from './Badge.types';

type Color = EasyTheme['color'];

/** [background, text] token per tone and emphasis. */
const TOKENS: Record<
  BadgeTone,
  Record<BadgeEmphasis, readonly [keyof Color['background'], keyof Color['text']]>
> = {
  neutral: { subtle: ['neutralSubtle', 'default'], bold: ['neutralBold', 'onNeutralBold'] },
  brand: { subtle: ['defaultSelected', 'brandSelected'], bold: ['brand', 'onBrand'] },
  info: { subtle: ['informationSubtle', 'info'], bold: ['informationBold', 'onInformationBold'] },
  positive: { subtle: ['positiveSubtle', 'positive'], bold: ['positiveBold', 'onPositiveBold'] },
  warning: { subtle: ['warningSubtle', 'warning'], bold: ['warningBold', 'onWarningBold'] },
  negative: { subtle: ['alertSubtle', 'negative'], bold: ['alertBold', 'onAlertBold'] },
};

export function badgeColors({ color }: EasyTheme, tone: BadgeTone, emphasis: BadgeEmphasis) {
  const [background, text] = TOKENS[tone][emphasis];
  return { backgroundColor: color.background[background], color: color.text[text] };
}

const createStyles = (theme: EasyTheme) =>
  StyleSheet.create({
    root: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: theme.space.xs,
      paddingVertical: theme.space.xxs,
      paddingHorizontal: theme.space.s,
      borderRadius: theme.radius.pill,
    },
    label: { ...theme.typography.caption, fontWeight: theme.fontWeight.medium, flexShrink: 1 },
    icon: { width: theme.size.iconS, height: theme.size.iconS },
  });

export function Badge({
  tone = 'neutral',
  emphasis = 'subtle',
  icon,
  children,
  style,
  ...rest
}: BadgeProps) {
  const { theme, styles } = useStyles(createStyles);
  const { backgroundColor, color } = badgeColors(theme, tone, emphasis);
  return (
    <View
      {...rest}
      accessible
      accessibilityRole="text"
      style={[styles.root, { backgroundColor }, style]}
    >
      {icon && (
        <View
          style={styles.icon}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          {icon}
        </View>
      )}
      <Text style={[styles.label, { color }]}>{children}</Text>
    </View>
  );
}
