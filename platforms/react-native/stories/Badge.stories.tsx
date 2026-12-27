import { Badge, badgeEmphases, badgeTones, useTheme } from '@nathan115210/native';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { View } from 'react-native';
import { LeafIcon } from './icons';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: 'Ready for pickup', tone: 'positive', emphasis: 'subtle' },
  argTypes: {
    tone: { control: 'inline-radio', options: badgeTones },
    emphasis: { control: 'inline-radio', options: badgeEmphases },
    icon: { control: false },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllTones: Story = {
  render: () => (
    <View style={{ gap: 12 }}>
      {badgeEmphases.map((emphasis) => (
        <View key={emphasis} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {badgeTones.map((tone) => (
            <Badge key={tone} tone={tone} emphasis={emphasis}>
              {tone}
            </Badge>
          ))}
        </View>
      ))}
    </View>
  ),
};

export const LongLabel: Story = {
  render: () => (
    <View style={{ width: 200 }}>
      <Badge tone="warning">Contains nuts, sesame and traces of shellfish</Badge>
    </View>
  ),
};

/** Native icons do not inherit the label color; pass it explicitly. */
function IconBadge(args: React.ComponentProps<typeof Badge>) {
  return <Badge {...args} icon={<LeafIcon color={useTheme().color.text.positive} />} />;
}

export const WithIcon: Story = {
  args: { children: 'Vegan' },
  render: (args) => <IconBadge {...args} />,
};
