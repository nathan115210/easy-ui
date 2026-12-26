import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, buttonSizes, buttonVariants } from '@nathan115210/web';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ArrowRightIcon, PlusIcon, TrashIcon } from '../icons';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Add to order', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: buttonVariants },
    size: { control: 'inline-radio', options: buttonSizes },
    leadingIcon: { control: false },
    trailingIcon: { control: false },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Ghost: Story = { args: { variant: 'ghost' } };
export const Destructive: Story = {
  args: { variant: 'destructive', children: 'Remove item', leadingIcon: <TrashIcon /> },
};

export const Variants: Story = {
  render: (args) => (
    <div className="easy-inline easy-gap-m">
      {buttonVariants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="easy-inline easy-gap-m">
      {buttonSizes.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  args: { leadingIcon: <PlusIcon />, trailingIcon: <ArrowRightIcon />, children: 'Add meal' },
};

export const Loading: Story = { args: { loading: true, children: 'Placing order' } };

export const Disabled: Story = {
  render: (args) => (
    <div className="easy-inline easy-gap-m">
      {buttonVariants.map((variant) => (
        <Button key={variant} {...args} variant={variant} disabled>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const FullWidth: Story = {
  args: { fullWidth: true, children: 'Checkout · 249 kr' },
  parameters: { layout: 'padded' },
};

/** A long label wraps instead of being cut off, so an amount at its end stays readable. */
export const LongLabel: Story = {
  render: (args) => (
    <div className="easy-stack easy-gap-m" style={{ inlineSize: 240 }}>
      <Button {...args} fullWidth>
        Place order for pickup at Storgatan 1 · 353 kr
      </Button>
      <Button {...args} variant="secondary" size="small" leadingIcon={<PlusIcon />}>
        Lägg till leveransinstruktioner
      </Button>
    </div>
  ),
};

export const MobileCheckout: Story = {
  tags: ['mobileOnly'],
  args: { fullWidth: true, size: 'large', children: 'Pay with card' },
  globals: { viewport: { value: 'easy414' } },
};

/** `asChild`: a router link (here a plain <a>) with Button styling. */
export const AsChildLink: Story = {
  name: 'asChild (link)',
  render: (args) => (
    <Button {...args} asChild variant="secondary" trailingIcon={<ArrowRightIcon />}>
      <a href="#checkout">Go to checkout</a>
    </Button>
  ),
};

export const AsChildDisabled: Story = {
  name: 'asChild (disabled link)',
  render: (args) => (
    <Button {...args} asChild disabled>
      <a href="#checkout">Go to checkout</a>
    </Button>
  ),
};

export const InteractionClick: Story = {
  name: 'Interaction · click and keyboard',
  tags: ['interaction', 'skipVisual'],
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Add to order' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};

export const InteractionLoading: Story = {
  name: 'Interaction · loading blocks clicks',
  tags: ['interaction', 'skipVisual'],
  args: { loading: true },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: /Add to order/ });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toBeEnabled(); // focusable, so the busy state is announced
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
