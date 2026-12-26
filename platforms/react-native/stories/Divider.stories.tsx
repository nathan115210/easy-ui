import { Divider, dividerOrientations, dividerTones, useTheme } from '@nathan115210/native';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text, View } from 'react-native';

const meta = {
  title: 'Components/Divider',
  component: Divider,
  argTypes: {
    orientation: { control: 'inline-radio', options: dividerOrientations },
    tone: { control: 'inline-radio', options: dividerTones },
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

function Label({ children }: { children: string }) {
  const { color, typography } = useTheme();
  return <Text style={[typography.bodyMedium, { color: color.text.default }]}>{children}</Text>;
}

export const Horizontal: Story = {
  render: (args) => (
    <View style={{ gap: 12 }}>
      <Label>Subtotal</Label>
      <Divider {...args} />
      <Label>Total</Label>
    </View>
  ),
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Label>Pickup</Label>
      <Divider {...args} />
      <Label>Delivery</Label>
    </View>
  ),
};

export const Tones: Story = {
  render: () => (
    <View style={{ gap: 16 }}>
      {dividerTones.map((tone) => (
        <View key={tone} style={{ gap: 4 }}>
          <Label>{tone}</Label>
          <Divider tone={tone} />
        </View>
      ))}
    </View>
  ),
};
