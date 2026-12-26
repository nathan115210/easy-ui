import { SearchIcon } from '@nathan115210/icons/react';
import { TextField, useTheme } from '@nathan115210/native';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from 'react-native';
import { expect, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Delivery address', placeholder: 'Storgatan 1, Stockholm' },
  argTypes: { leading: { control: false }, trailing: { control: false } },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHint: Story = { args: { hint: 'We only use this to deliver your order.' } };
export const WithError: Story = {
  args: {
    label: 'Email',
    defaultValue: 'anna@',
    error: 'Enter a valid email address',
    hint: 'For your receipt',
  },
};
export const Required: Story = {
  args: { label: 'Full name', required: true, placeholder: undefined },
};
export const Disabled: Story = {
  // axe exempts disabled labels from contrast only through <label for>, which React Native does not have.
  tags: ['skipA11y'],
  args: { disabled: true, defaultValue: 'Storgatan 1' },
};

function SlotsExample(args: React.ComponentProps<typeof TextField>) {
  const { color, typography } = useTheme();
  return (
    <TextField
      {...args}
      leading={<SearchIcon size={20} color={color.icon.medium} />}
      trailing={<Text style={[typography.bodyMedium, { color: color.text.medium }]}>SEK</Text>}
    />
  );
}

export const WithSlots: Story = {
  args: { label: 'Maximum price (SEK)', placeholder: '150', inputMode: 'numeric' },
  render: (args) => <SlotsExample {...args} />,
};

export const InteractionTyping: Story = {
  name: 'Interaction · label and typing',
  tags: ['interaction', 'skipVisual'],
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Delivery address' });
    await userEvent.type(input, 'Storgatan 1');
    await expect(input).toHaveValue('Storgatan 1');
  },
};
