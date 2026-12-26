import type { Meta, StoryObj } from '@storybook/react-vite';
import { breakpoints, radius, space } from '@nathan115210/tokens';

function Spacing() {
  return (
    <div className="easy-stack easy-gap-xxl">
      <section className="easy-stack easy-gap-s">
        <h2 className="easy-text-heading-medium">Spacing (8px grid)</h2>
        {Object.entries(space).map(([name, value]) => (
          <div key={name} className="easy-inline easy-gap-m">
            <code className="easy-text-body-small" style={{ inlineSize: 140 }}>
              --easy-space-{name}
            </code>
            <span className="easy-text-body-small" style={{ inlineSize: 48 }}>
              {value}px
            </span>
            <span
              style={{
                inlineSize: value * 4,
                blockSize: 16,
                borderRadius: 'var(--easy-radius-xs)',
                background: 'var(--easy-color-background-brand)',
              }}
            />
          </div>
        ))}
      </section>
      <section className="easy-stack easy-gap-s">
        <h2 className="easy-text-heading-medium">Corner radius</h2>
        <div className="easy-inline easy-gap-l">
          {[...Object.entries(radius), ['rounded', '50%'] as const].map(([name, value]) => (
            <div key={name} className="easy-stack easy-gap-xs" style={{ alignItems: 'center' }}>
              <span
                style={{
                  inlineSize: 64,
                  blockSize: 64,
                  borderRadius: `var(--easy-radius-${name})`,
                  background: 'var(--easy-color-background-information-subtle)',
                  border: '2px solid var(--easy-color-border-brand)',
                }}
              />
              <span className="easy-text-caption">
                {name} · {typeof value === 'number' ? `${value}px` : value}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Grid() {
  return (
    <div className="easy-stack easy-gap-l">
      <p className="easy-text-body-medium" style={{ margin: 0 }}>
        12 columns · gap 12px below 768px, 24px from 768px. Breakpoints:{' '}
        {Object.values(breakpoints).join(' · ')}.
      </p>
      <div className="easy-container easy-container--fixed" style={{ paddingInline: 0 }}>
        <div className="easy-grid">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className="easy-col-span-1 easy-text-caption"
              style={{
                blockSize: 64,
                display: 'grid',
                placeItems: 'center',
                background: 'var(--easy-color-background-information-subtle)',
                color: 'var(--easy-color-text-brand)',
              }}
            >
              {i + 1}
            </div>
          ))}
          <div
            className="easy-col-span-12 easy-col-m-span-8 easy-p-l"
            style={{ background: 'var(--easy-color-background-medium)' }}
          >
            span 12 → 8 (≥768)
          </div>
          <div
            className="easy-col-span-12 easy-col-m-span-4 easy-p-l"
            style={{ background: 'var(--easy-color-background-medium)' }}
          >
            span 12 → 4 (≥768)
          </div>
        </div>
      </div>
    </div>
  );
}

const meta = { title: 'Foundations/Spacing & Grid' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const SpacingAndRadius: Story = { name: 'Spacing & radius', render: () => <Spacing /> };
export const ResponsiveGrid: Story = { name: '12-column grid', render: () => <Grid /> };
