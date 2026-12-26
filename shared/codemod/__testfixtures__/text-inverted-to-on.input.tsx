import { cssVars } from '@nathan115210/tokens';
import { useTheme } from '@nathan115210/native';

export function PromoBanner() {
  const theme = useTheme();
  const { textBrandInverted, iconBrandInverted: iconColor } = cssVars.color;
  const { textBrandInverted: withDefault = '#fff' } = cssVars.color;
  const {
    text: { brandInverted = 'white' },
  } = theme.color;
  return (
    <div
      style={{
        color: cssVars.color.textBrandInverted,
        borderColor: `var(--easy-color-icon-brand-inverted)`,
        outlineColor: 'var(--easy-color-text-brand-inverted)',
        caretColor: textBrandInverted,
        fill: iconColor,
        background: theme.color.text.brandInverted,
        stroke: theme.color.icon.brandInverted,
        color: theme?.color?.icon?.brandInverted,
        outlineColor: theme.color.icon['brandInverted'],
        fill: withDefault ?? brandInverted,
        accentColor: cssVars.color.textDefaultInverted,
      }}
    />
  );
}
