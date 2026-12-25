import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import type { DividerProps } from './Divider.types';

export function Divider({
  orientation = 'horizontal',
  tone = 'subtle',
  decorative = false,
  style,
  ...rest
}: DividerProps) {
  const theme = useTheme();
  const color = tone === 'subtle' ? theme.color.border.medium : theme.color.border.default;
  const thickness = StyleSheet.hairlineWidth > 0 ? theme.size.borderWidthDefault : 1;

  return (
    <View
      {...rest}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
      accessibilityElementsHidden={decorative}
      importantForAccessibility={decorative ? 'no-hide-descendants' : 'auto'}
      style={[
        { backgroundColor: color },
        orientation === 'horizontal'
          ? { height: thickness, alignSelf: 'stretch' }
          : { width: thickness, alignSelf: 'stretch', minHeight: theme.space.l },
        style,
      ]}
    />
  );
}
