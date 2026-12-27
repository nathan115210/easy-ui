import { Button, buttonSizes, buttonVariants, useTheme } from '@nathan115210/native';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ArrowRightIcon, PlusIcon } from './icons';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Add to order', onPress: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: buttonVariants },
    size: { control: 'inline-radio', options: buttonSizes },
    leadingIcon: { control: false },
    trailingIcon: { control: false },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 } as const;

export const Primary: Story = {};

export const Variants: Story = {
  render: (args) => (
    <View style={row}>
      {buttonVariants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </View>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <View style={row}>
      {buttonSizes.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </View>
  ),
};

/** Native icons do not inherit the label color; pass it explicitly. */
function IconButton(args: React.ComponentProps<typeof Button>) {
  const color = useTheme().color.text.onBrand;
  return (
    <Button
      {...args}
      leadingIcon={<PlusIcon color={color} />}
      trailingIcon={<ArrowRightIcon color={color} />}
    />
  );
}

export const WithIcons: Story = {
  args: { children: 'Add meal' },
  render: (args) => <IconButton {...args} />,
};

export const Loading: Story = {
  // react-native-web gives the spinner its own progressbar role; iOS and Android read the button as one element.
  tags: ['skipA11y'],
  args: { loading: true, children: 'Placing order' },
};

export const Disabled: Story = {
  render: (args) => (
    <View style={row}>
      {buttonVariants.map((variant) => (
        <Button key={variant} {...args} variant={variant} disabled>
          {variant}
        </Button>
      ))}
    </View>
  ),
};

export const FullWidth: Story = { args: { fullWidth: true, children: 'Checkout · 249 kr' } };

/** A long label wraps instead of being cut off, so an amount at its end stays readable. */
export const LongLabel: Story = {
  render: (args) => (
    <View style={{ width: 240, gap: 12, alignItems: 'flex-start' }}>
      <Button {...args} fullWidth>
        Place order for pickup at Storgatan 1 · 353 kr
      </Button>
      <Button {...args} variant="secondary" size="small">
        Lägg till leveransinstruktioner för budet
      </Button>
    </View>
  ),
};

export const InteractionPress: Story = {
  name: 'Interaction · press',
  tags: ['interaction', 'skipVisual'],
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Add to order' }));
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};
