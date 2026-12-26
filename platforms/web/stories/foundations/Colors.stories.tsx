import type { Meta, StoryObj } from '@storybook/react-vite';
import { palette, semanticColors } from '@nathan115210/tokens';
import type { CSSProperties } from 'react';

const swatch: CSSProperties = {
  inlineSize: 40,
  blockSize: 40,
  borderRadius: 'var(--easy-radius-default)',
  border: '1px solid var(--easy-color-border-medium)',
  flexShrink: 0,
};

const cell: CSSProperties = {
  padding: 'var(--easy-space-s) var(--easy-space-m)',
  borderBlockEnd: '1px solid var(--easy-color-border-medium)',
  textAlign: 'start',
  verticalAlign: 'middle',
};

const groups = ['background', 'text', 'icon', 'border'] as const;

function SemanticTable() {
  return (
    <div className="easy-stack easy-gap-xxl">
      {groups.map((group) => (
        <section key={group}>
          <h2 className="easy-text-heading-medium">{group}</h2>
          <table
            style={{ borderCollapse: 'collapse', inlineSize: '100%' }}
            className="easy-text-body-small"
          >
            <thead>
              <tr>
                <th style={cell}>Swatch</th>
                <th style={cell}>Token</th>
                <th style={cell}>Light</th>
                <th style={cell}>Dark</th>
              </tr>
            </thead>
            <tbody>
              {semanticColors
                .filter((c) => c.group === group)
                .map((c) => (
                  <tr key={c.name}>
                    <td style={cell}>
                      <span
                        style={{ ...swatch, display: 'block', background: `var(${c.cssVar})` }}
                      />
                    </td>
                    <td style={cell}>
                      <code>{c.cssVar}</code>
                    </td>
                    <td style={cell}>
                      {c.lightRef} · <code>{c.light}</code>
                    </td>
                    <td style={cell}>
                      {c.darkRef} · <code>{c.dark}</code>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}

function PrimitivePalette() {
  return (
    <div className="easy-stack easy-gap-xl">
      <p
        className="easy-text-body-medium"
        style={{ color: 'var(--easy-color-text-medium)', margin: 0 }}
      >
        Tier 1 primitives are documentation only. Components consume the semantic tokens above.
      </p>
      {Object.entries(palette).map(([scale, steps]) => (
        <section key={scale}>
          <h2 className="easy-text-heading-small">{scale}</h2>
          <ul
            className="easy-inline easy-gap-m"
            style={{ listStyle: 'none', margin: 0, padding: 0 }}
          >
            {Object.entries(steps).map(([step, value]) => (
              <li key={step} className="easy-stack easy-gap-xs" style={{ inlineSize: 88 }}>
                <span style={{ ...swatch, inlineSize: 88, blockSize: 48, background: value }} />
                <span className="easy-text-caption">
                  {scale}-{step}
                  <br />
                  <code>{value}</code>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const meta = {
  title: 'Foundations/Colors',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SemanticTokens: Story = { render: () => <SemanticTable /> };
export const Primitives: Story = { render: () => <PrimitivePalette /> };
