import { cssVars } from '@nathan115210/tokens';
import { useTheme } from '@nathan115210/native';

export function PromoBanner() {
  const theme = useTheme();
  const { textOnBrand: textBrandInverted, iconOnBrand: iconColor } = cssVars.color;
  const { textOnBrand: withDefault = '#fff' } = cssVars.color;
  const {
    text: { onBrand: brandInverted = 'white' },
  } = theme.color;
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
        color: theme?.color?.icon?.onBrand,
        outlineColor: theme.color.icon['onBrand'],
        fill: withDefault ?? brandInverted,
        accentColor: cssVars.color.textDefaultInverted,
      }}
    />
  );
}
