import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchIcon } from '@nathan115210/icons/react';
import { TextField } from '@nathan115210/web';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Delivery address', placeholder: 'Storgatan 1, Stockholm' },
  argTypes: { leading: { control: false }, trailing: { control: false } },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 480 }}>
        <Story />
      </div>
    ),
  ],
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
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Storgatan 1' } };
export const WithSlots: Story = {
  args: {
    label: 'Maximum price (SEK)',
    placeholder: '150',
    inputMode: 'numeric',
    leading: <SearchIcon />,
    trailing: <span>SEK</span>,
  },
};

function ControlledExample() {
  const [value, setValue] = useState('');
  const error = value.length > 0 && value.length < 3 ? 'Use at least 3 characters' : undefined;
  return (
    <TextField
      label="Order note"
      hint="Visible to the restaurant"
      value={value}
      error={error}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}

export const Controlled: Story = { render: () => <ControlledExample /> };

export const InteractionTyping: Story = {
  name: 'Interaction · label, typing and error',
  tags: ['interaction', 'skipVisual'],
  args: { error: 'Enter a street address.' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: /Delivery address/ });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(/Enter a street address\./);
    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await userEvent.type(input, 'Storgatan 1');
    await expect(input).toHaveValue('Storgatan 1');
    await userEvent.clear(input);
    await expect(input).toHaveValue('');
  },
};
