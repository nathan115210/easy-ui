import { cssVars } from '@easy-ui/tokens';
import { useTheme } from '@easy-ui/native';

export function PromoBanner() {
  const theme = useTheme();
  const { textOnBrand: textBrandInverted, iconOnBrand: iconColor } = cssVars.color;
  return (
    <div
      style={{
        color: cssVars.color.textOnBrand,
        borderColor: `var(--easy-color-icon-on-brand)`,
        outlineColor: 'var(--easy-color-text-on-brand)',
        caretColor: textBrandInverted,
        fill: iconColor,
        background: theme.color.text.onBrand,
        stroke: theme.color.icon.onBrand,
        accentColor: cssVars.color.textDefaultInverted,
      }}
    />
  );
}
