#!/usr/bin/env node
/**
 * Scaffold a component on ONE platform. Run it from the platform folder:
 *
 *   pnpm gen:component Chip            # writes files, refuses to overwrite
 *   pnpm gen:component Chip --dry-run  # prints the plan only
 *
 * Wiring that needs judgement (exports, docs) is printed as a checklist.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const [platform, name, ...flags] = process.argv.slice(2);
const dryRun = flags.includes('--dry-run');

const platforms = ['web', 'react-native', 'ios'];
if (!platforms.includes(platform) || !name || !/^[A-Z][A-Za-z0-9]+$/.test(name)) {
  console.error(
    'Usage, from a folder in platforms/: pnpm gen:component <PascalCaseName> [--dry-run]',
  );
  process.exit(1);
}

const kebab = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const allFiles = {
  [`platforms/web/src/components/${name}/${name}.tsx`]: `import { cx } from '../../utils/cx.js';
import styles from './${name}.module.css';
import type { ${name}Props } from './${name}.types.js';

/** TODO: one-line purpose. Server-component safe (add 'use client' only for handlers/hooks). */
export function ${name}({ className, children, ref, ...rest }: ${name}Props) {
  return (
    <div {...rest} ref={ref} className={cx(styles.root, className)}>
      {children}
    </div>
  );
}
`,
  [`platforms/web/src/components/${name}/${name}.module.css`]: `/*
 * Tier 3 variables: --easy-${kebab}-bg, --easy-${kebab}-fg.
 * Bundled into @layer easy.components by scripts/bundle-css.mjs — do not add @layer here.
 */
.root {
  --easy-${kebab}-bg: var(--easy-color-background-elevated);
  --easy-${kebab}-fg: var(--easy-color-text-default);

  background-color: var(--easy-${kebab}-bg);
  color: var(--easy-${kebab}-fg);
  font-family: var(--easy-font-family-base);
}
`,
  [`platforms/web/src/components/${name}/${name}.types.ts`]: `import type { HTMLAttributes, ReactNode, Ref } from 'react';

export interface ${name}Props extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}
`,
  [`platforms/web/src/components/${name}/${name}.test.tsx`]: `import { render, screen } from '@testing-library/react';
import { ${name} } from './${name}.js';

describe('${name}', () => {
  it('renders children with the root class', () => {
    render(<${name} data-testid="${kebab}">Content</${name}>);
    expect(screen.getByTestId('${kebab}')).toHaveClass('easy-${kebab}');
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
`,
  [`platforms/web/src/components/${name}/index.ts`]: `export { ${name} } from './${name}.js';
export type { ${name}Props } from './${name}.types.js';
`,
  [`platforms/react-native/src/components/${name}/${name}.tsx`]: `import type { EasyTheme } from '@nathan115210/tokens/native';
import { StyleSheet, View } from 'react-native';
import { useStyles } from '../../theme/useStyles';
import type { ${name}Props } from './${name}.types';

const createStyles = (theme: EasyTheme) =>
  StyleSheet.create({
    root: { backgroundColor: theme.color.background.elevated },
  });

export function ${name}({ style, children, ...rest }: ${name}Props) {
  const { styles } = useStyles(createStyles);
  return (
    <View {...rest} style={[styles.root, style]}>
      {children}
    </View>
  );
}
`,
  [`platforms/react-native/src/components/${name}/${name}.types.ts`]: `import type { ReactNode } from 'react';
import type { ViewProps } from 'react-native';

export interface ${name}Props extends ViewProps {
  children?: ReactNode;
}
`,
  [`platforms/react-native/src/components/${name}/${name}.test.tsx`]: `import { lightTheme } from '@nathan115210/tokens/native';
import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../../test-utils';
import { ${name} } from './${name}';

describe('${name} (native)', () => {
  it('renders on the elevated surface', async () => {
    await renderWithTheme(<${name} testID="${kebab}" />);
    expect(screen.getByTestId('${kebab}')).toHaveStyle({
      backgroundColor: lightTheme.color.background.elevated,
    });
  });
});
`,
  [`platforms/react-native/src/components/${name}/index.ts`]: `export { ${name} } from './${name}';
export type { ${name}Props } from './${name}.types';
`,
  [`platforms/ios/Sources/EasyUI/Easy${name}.swift`]: `import SwiftUI
import EasyUITokens

/// TODO: one-line purpose.
public struct Easy${name}<Content: View>: View {
    private let content: Content

    public init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some View {
        content
            .foregroundStyle(EasyColor.textDefault)
            .background(EasyColor.backgroundElevated)
    }
}

#Preview("${name} · Light") {
    Easy${name} { Text("${name}") }.padding()
}

#Preview("${name} · Dark") {
    Easy${name} { Text("${name}") }.padding().preferredColorScheme(.dark)
}
`,
  [`platforms/web/stories/components/${name}.stories.tsx`]: `import { ${name} } from '@nathan115210/web';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/${name}',
  component: ${name},
  args: { children: '${name}' },
} satisfies Meta<typeof ${name}>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
`,
  [`platforms/react-native/stories/${name}.stories.tsx`]: `import { ${name} } from '@nathan115210/native';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/${name}',
  component: ${name},
} satisfies Meta<typeof ${name}>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
`,
};

const files = Object.fromEntries(
  Object.entries(allFiles).filter(([file]) => file.startsWith(`platforms/${platform}/`)),
);

const existing = Object.keys(files).filter((file) => existsSync(join(repo, file)));
if (existing.length) {
  console.error(`✖ Refusing to overwrite:\n  ${existing.join('\n  ')}`);
  process.exit(1);
}

console.log(`${dryRun ? 'Would create' : 'Created'} ${name} (${Object.keys(files).length} files):`);
for (const [file, content] of Object.entries(files)) {
  if (!dryRun) {
    mkdirSync(dirname(join(repo, file)), { recursive: true });
    writeFileSync(join(repo, file), content);
  }
  console.log(`  ${relative(repo, join(repo, file))}`);
}

const nextSteps = {
  web: `  1. Export it from src/index.ts; add "./${kebab}" to package.json#exports and .size-limit.json.
  2. Cover every variant and state in the story, add a play() test if interactive, and an .mdx page.`,
  'react-native': `  1. Export it from src/index.ts.
  2. Cover every variant and state in the story; add a play() test if interactive.`,
  ios: `  1. Add a section to Gallery.swiftpm/Sources/GalleryApp.swift.
  2. Add tests to Tests/EasyUITests.`,
};
console.log(`\nThen:\n${nextSteps[platform]}\n  3. pnpm check, then pnpm changeset.`);
