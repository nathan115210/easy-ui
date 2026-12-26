import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Button, Card, Divider, TextField } from '@nathan115210/web';
import { ClockIcon, LeafIcon } from '../icons';

const meals = [
  {
    name: 'Salmon & dill bowl',
    detail: 'Baked salmon, new potatoes',
    price: 129,
    tag: 'Popular',
    tone: 'brand',
  },
  {
    name: 'Forest mushroom soup',
    detail: 'Chanterelles, rye crisp',
    price: 95,
    tag: 'Vegan',
    tone: 'positive',
  },
  {
    name: 'Reindeer wrap',
    detail: 'Lingonberry, pickled onion',
    price: 115,
    tag: 'Spicy',
    tone: 'warning',
  },
] as const;

function MealList() {
  return (
    <main
      className="easy-container easy-container--fixed easy-stack easy-gap-l"
      style={{ paddingBlock: 'var(--easy-space-xl)' }}
    >
      <h1 className="easy-text-heading-large" style={{ margin: 0 }}>
        Today&apos;s menu
      </h1>
      {/* role="list": Safari drops list semantics when the bullets are removed. */}
      <ul role="list" className="easy-grid" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {meals.map((meal) => (
          <li key={meal.name} className="easy-col-span-12 easy-col-m-span-6 easy-col-xl-span-4">
            <Card surface="interactive" href={`#${meal.name}`}>
              <span className="easy-stack easy-gap-xs">
                <span
                  className="easy-inline easy-gap-s"
                  style={{ justifyContent: 'space-between' }}
                >
                  <span className="easy-text-heading-xsmall">{meal.name}</span>
                  <Badge
                    tone={meal.tone}
                    icon={meal.tone === 'positive' ? <LeafIcon /> : undefined}
                  >
                    {meal.tag}
                  </Badge>
                </span>
                <span
                  className="easy-text-body-small"
                  style={{ color: 'var(--easy-color-text-medium)' }}
                >
                  {meal.detail}
                </span>
                <span className="easy-text-body-medium-strong">{meal.price} kr</span>
              </span>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}

function Checkout() {
  return (
    <main
      className="easy-container easy-stack easy-gap-l"
      style={{ maxInlineSize: 480, paddingBlock: 'var(--easy-space-xl)' }}
    >
      <h1 className="easy-text-heading-large" style={{ margin: 0 }}>
        Checkout
      </h1>
      <Card surface="elevated" as="section" aria-label="Order summary">
        <div className="easy-stack easy-gap-m">
          <div className="easy-inline easy-gap-s" style={{ justifyContent: 'space-between' }}>
            <span className="easy-text-heading-xsmall">Order #2041</span>
            <Badge tone="info" icon={<ClockIcon />}>
              Ready 12:30
            </Badge>
          </div>
          <Divider />
          <div className="easy-inline" style={{ justifyContent: 'space-between' }}>
            <span>2 × Salmon &amp; dill bowl</span>
            <span>258 kr</span>
          </div>
          <div className="easy-inline" style={{ justifyContent: 'space-between' }}>
            <span>1 × Forest mushroom soup</span>
            <span>95 kr</span>
          </div>
          <Divider tone="default" />
          <div
            className="easy-inline easy-text-body-medium-strong"
            style={{ justifyContent: 'space-between' }}
          >
            <span>Total</span>
            <span>353 kr</span>
          </div>
        </div>
      </Card>
      <form className="easy-stack easy-gap-l" onSubmit={(e) => e.preventDefault()}>
        <TextField label="Name" required autoComplete="name" />
        <TextField
          label="Phone"
          type="tel"
          hint="We text you when your order is ready"
          autoComplete="tel"
        />
        <Button type="submit" fullWidth size="large">
          Place order · 353 kr
        </Button>
      </form>
    </main>
  );
}

const meta = { title: 'Templates/Examples', parameters: { layout: 'fullscreen' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const MenuList: Story = { name: 'Menu list', render: () => <MealList /> };
export const CheckoutForm: Story = { name: 'Checkout', render: () => <Checkout /> };
