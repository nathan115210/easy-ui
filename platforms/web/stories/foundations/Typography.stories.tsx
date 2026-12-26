import type { Meta, StoryObj } from '@storybook/react-vite';
import { typography } from '@nathan115210/tokens';

function TypeScale() {
  return (
    <div className="easy-stack easy-gap-l">
      {Object.values(typography).map((style) => (
        <div
          key={style.name}
          className="easy-stack easy-gap-xxs"
          style={{
            paddingBlockEnd: 'var(--easy-space-l)',
            borderBlockEnd: '1px solid var(--easy-color-border-medium)',
          }}
        >
          <span className="easy-text-caption" style={{ color: 'var(--easy-color-text-medium)' }}>
            {style.className} · {style.fontSizePx}/{style.lineHeightPx} · {style.fontWeight}
            {style.textDecoration === 'underline' ? ' · underline' : ''}
          </span>
          <span className={style.className}>Fresh Nordic meals, delivered calmly.</span>
        </div>
      ))}
    </div>
  );
}

const meta = { title: 'Foundations/Typography' } satisfies Meta;
export default meta;

export const TypeScaleStory: StoryObj<typeof meta> = {
  name: 'Type scale',
  render: () => <TypeScale />,
};
