/** Where one component lives on each platform and in Figma; names follow the repo layout and docs/FIGMA-SETUP.md. */
export function Platforms({ name }: { name: string }) {
  const rows = [
    ['Web', `import { ${name} } from '@easy-ui/web'`, `packages/web/src/components/${name}/`],
    [
      'React Native',
      `import { ${name} } from '@easy-ui/native'`,
      `packages/native/src/components/${name}/`,
    ],
    ['SwiftUI', `Easy${name}`, `packages/swiftui/Sources/EasyUI/Easy${name}.swift`],
    ['Figma', `❖ ${name}`, `Easy Design System › ${name} page`],
  ];
  return (
    <table>
      <thead>
        <tr>
          <th>Platform</th>
          <th>Use</th>
          <th>Source</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([platform, use, source]) => (
          <tr key={platform}>
            <td>{platform}</td>
            <td>
              <code>{use}</code>
            </td>
            <td>
              <code>{source}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
