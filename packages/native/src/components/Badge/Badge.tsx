import type { EasyTheme } from '@easy-ui/tokens/native';
import { StyleSheet, Text, View } from 'react-native';
import { useStyles } from '../../theme/useStyles';
import type { BadgeEmphasis, BadgeProps, BadgeTone } from './Badge.types';

/** Same tone → token mapping as @easy-ui/web Badge.module.css. */
export function badgeColors(theme: EasyTheme, tone: BadgeTone, emphasis: BadgeEmphasis) {
  const { background: b, text: t } = theme.color;
  const map = {
    neutral: { subtle: [b.neutralSubtle, t.default], bold: [b.neutralBold, t.onNeutralBold] },
    brand: { subtle: [b.defaultSelected, t.brandSelected], bold: [b.brand, t.onBrand] },
    info: { subtle: [b.informationSubtle, t.info], bold: [b.informationBold, t.onInformationBold] },
    positive: { subtle: [b.positiveSubtle, t.positive], bold: [b.positiveBold, t.onPositiveBold] },
    warning: { subtle: [b.warningSubtle, t.warning], bold: [b.warningBold, t.onWarningBold] },
    negative: { subtle: [b.alertSubtle, t.negative], bold: [b.alertBold, t.onAlertBold] },
  } as const;
  const [backgroundColor, color] = map[tone][emphasis];
  return { backgroundColor, color };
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
    label: { ...theme.typography.caption, fontWeight: '500' },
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
