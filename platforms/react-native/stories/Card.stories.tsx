import { Badge, Card, cardPaddings, cardSurfaces, useTheme } from '@easy-ui/native';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text, View } from 'react-native';
import { fn } from 'storybook/test';

const meta = {
  title: 'Components/Card',
  component: Card,
  argTypes: {
    surface: { control: 'inline-radio', options: cardSurfaces },
    padding: { control: 'inline-radio', options: cardPaddings },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

function MealContent() {
  const { color, space, typography } = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.s }}>
        <Text style={[typography.headingXSmall, { color: color.text.default }]}>
          Salmon &amp; dill bowl
        </Text>
        <Badge tone="positive">Ready</Badge>
      </View>
      <Text style={[typography.bodySmall, { color: color.text.medium }]}>
        Baked salmon, new potatoes, pickled cucumber
      </Text>
      <Text style={[typography.bodyMediumStrong, { color: color.text.default }]}>129 kr</Text>
    </View>
  );
}

export const Base: Story = { args: { surface: 'base', children: <MealContent /> } };
export const Elevated: Story = { args: { surface: 'elevated', children: <MealContent /> } };
export const Interactive: Story = {
  args: { surface: 'interactive', onPress: fn(), children: <MealContent /> },
};
export const InteractiveDisabled: Story = {
  args: { surface: 'interactive', disabled: true, children: <MealContent /> },
};

function PaddingLabel({ children }: { children: string }) {
  const { color, typography } = useTheme();
  return <Text style={[typography.bodyMedium, { color: color.text.default }]}>{children}</Text>;
}

export const Paddings: Story = {
  render: () => (
    <View style={{ gap: 12 }}>
      {cardPaddings.map((padding) => (
        <Card key={padding} padding={padding}>
          <PaddingLabel>{`padding = ${padding}`}</PaddingLabel>
        </Card>
      ))}
    </View>
  ),
};
