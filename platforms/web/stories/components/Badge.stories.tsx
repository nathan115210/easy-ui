import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, badgeEmphases, badgeTones } from '@nathan115210/web';
import { LeafIcon } from '../icons';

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
    <div className="easy-stack easy-gap-m">
      {badgeEmphases.map((emphasis) => (
        <div key={emphasis} className="easy-inline easy-gap-s">
          {badgeTones.map((tone) => (
            <Badge key={tone} tone={tone} emphasis={emphasis}>
              {tone}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const LongLabel: Story = {
  render: () => (
    <div style={{ inlineSize: 200 }}>
      <Badge tone="warning" icon={<LeafIcon />}>
        Contains nuts, sesame and traces of shellfish
      </Badge>
    </div>
  ),
};

export const WithIcon: Story = {
  args: { tone: 'positive', icon: <LeafIcon />, children: 'Vegan' },
};
