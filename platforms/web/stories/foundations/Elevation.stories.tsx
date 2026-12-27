import type { Meta, StoryObj } from '@storybook/react-vite';

const levels = [
  ['sm', '0 0 8px', 'Subtle card / hover'],
  ['md', '0 4px 16px', 'Elevated surface / dropdown'],
  ['lg', '0 8px 24px', 'Popover / floating panel'],
  ['xl', '0 16px 24px', 'Modal / sheet'],
] as const;

function Elevation() {
  return (
    <div className="easy-stack easy-gap-xl">
      <div className="easy-inline easy-gap-xxl" style={{ padding: 'var(--easy-space-xl)' }}>
        {levels.map(([name, geometry, usage]) => (
          <div
            key={name}
            className="easy-stack easy-gap-xs easy-p-l"
            style={{
              inlineSize: 200,
              borderRadius: 'var(--easy-radius-m)',
              background: 'var(--easy-color-background-elevated)',
              border: '1px solid var(--easy-color-border-elevated)',
              boxShadow: `var(--easy-elevation-${name})`,
            }}
          >
            <strong className="easy-text-heading-xsmall">elevation-{name}</strong>
            <code className="easy-text-caption">{geometry}</code>
            <span
              className="easy-text-body-small"
              style={{ color: 'var(--easy-color-text-medium)' }}
            >
              {usage}
            </span>
          </div>
        ))}
      </div>
      <section className="easy-stack easy-gap-s">
        <h2 className="easy-text-heading-small">Focus state</h2>
        <button
          type="button"
          className="easy-text-body-medium-strong"
          style={{
            alignSelf: 'flex-start',
            padding: 'var(--easy-space-s) var(--easy-space-l)',
            borderRadius: 'var(--easy-radius-default)',
            border: '1px solid var(--easy-color-border-default)',
            background: 'var(--easy-color-background-elevated)',
            color: 'var(--easy-color-text-default)',
            outline:
              'var(--easy-focus-ring-width) var(--easy-focus-ring-style) var(--easy-color-border-default-focus)',
            outlineOffset: 'var(--easy-focus-ring-offset)',
          }}
        >
          2px ring · 2px offset · border-default-focus
        </button>
      </section>
    </div>
  );
}

const meta = { title: 'Foundations/Elevation' } satisfies Meta;
export default meta;

export const Levels: StoryObj<typeof meta> = {
  name: 'Elevation & focus',
  render: () => <Elevation />,
};
