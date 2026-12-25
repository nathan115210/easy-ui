import { cssVars } from '@easy-ui/tokens';
import { useTheme } from '@easy-ui/native';

export function PromoBanner() {
  const theme = useTheme();
  const { textBrandInverted, iconBrandInverted: iconColor } = cssVars.color;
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
        accentColor: cssVars.color.textDefaultInverted,
      }}
    />
  );
}
