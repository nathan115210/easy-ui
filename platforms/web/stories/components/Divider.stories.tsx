import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider, dividerOrientations, dividerTones } from '@nathan115210/web';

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

export const Horizontal: Story = {
  render: (args) => (
    <div className="easy-stack easy-gap-m" style={{ maxInlineSize: 360 }}>
      <span>Subtotal</span>
      <Divider {...args} />
      <span>Total</span>
    </div>
  ),
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <div className="easy-inline easy-gap-m" style={{ blockSize: 24 }}>
      <span>Pickup</span>
      <Divider {...args} />
      <span>Delivery</span>
    </div>
  ),
};

export const Tones: Story = {
  render: () => (
    <div className="easy-stack easy-gap-l" style={{ maxInlineSize: 360 }}>
      {dividerTones.map((tone) => (
        <div key={tone} className="easy-stack easy-gap-xs">
          <span className="easy-text-caption">{tone}</span>
          <Divider tone={tone} />
        </div>
      ))}
    </div>
  ),
};
