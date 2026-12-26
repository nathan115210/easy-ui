import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Card, type CardButtonProps, type CardProps } from '@nathan115210/web';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Components/Card',
  component: Card,
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<CardProps>;

export default meta;
// CardProps is a discriminated union (static | link | button); type stories against it directly.
type Story = StoryObj<CardProps>;

const MealContent = () => (
  <span className="easy-stack easy-gap-xs">
    <span className="easy-inline easy-gap-s" style={{ justifyContent: 'space-between' }}>
      <span className="easy-text-heading-xsmall">Salmon &amp; dill bowl</span>
      <Badge tone="positive">Ready</Badge>
    </span>
    <span className="easy-text-body-small" style={{ color: 'var(--easy-color-text-medium)' }}>
      Baked salmon, new potatoes, pickled cucumber
    </span>
    <span className="easy-text-body-medium-strong">129 kr</span>
  </span>
);

export const Base: Story = { args: { surface: 'base', children: <MealContent /> } };
export const Elevated: Story = { args: { surface: 'elevated', children: <MealContent /> } };
export const InteractiveButton: Story = {
  name: 'Interactive (button)',
  args: { surface: 'interactive', onClick: fn(), children: <MealContent /> },
};
export const InteractiveLink: Story = {
  name: 'Interactive (link)',
  args: { surface: 'interactive', href: '#meal-1', children: <MealContent /> },
};

export const Paddings: Story = {
  render: () => (
    <div className="easy-stack easy-gap-m">
      {(['none', 's', 'm', 'l'] as const).map((padding) => (
        <Card key={padding} padding={padding}>
          padding = {padding}
        </Card>
      ))}
    </div>
  ),
};

/** `asChild`: your own link element (e.g. Next.js <Link>) rendered as an interactive card. */
export const InteractiveAsChild: Story = {
  name: 'Interactive (asChild link)',
  render: () => (
    <Card surface="interactive" asChild>
      <a href="#meal-2">
        <MealContent />
      </a>
    </Card>
  ),
};

export const InteractionActivate: StoryObj<CardButtonProps> = {
  name: 'Interaction · mouse and keyboard activation',
  tags: ['interaction', 'skipVisual'],
  args: { surface: 'interactive', onClick: fn(), children: <MealContent /> },
  play: async ({ args, canvasElement }) => {
    const card = within(canvasElement).getByRole('button', { name: /Salmon & dill bowl/ });
    await userEvent.click(card);
    await expect(card).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};
