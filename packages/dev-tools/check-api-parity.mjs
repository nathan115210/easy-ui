#!/usr/bin/env node
/**
 * API parity: every contract in @easy-ui/core (variant arrays) must match
 *   1. the SwiftUI enum of the same name (cases, order, raw values), and
 *   2. the arrays web and native actually export (they must be re-exports of core, not copies).
 * Exit 1 on any drift.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const packages = join(dirname(fileURLToPath(import.meta.url)), '..');
const { contracts } = await import(pathToFileURL(join(packages, 'core/dist/index.js')).href);

/** `button.variant` → `EasyButtonVariant` */
const swiftEnumName = (key) =>
  'Easy' +
  key
    .split('.')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');

/** Parse `public enum X: String, … { case a, b = "c" … }` → { X: ['a', 'c'] } (raw values). */
export function parseSwiftEnums(source) {
  const enums = {};
  for (const [, name, body] of source.matchAll(/public enum (\w+): String[^{]*\{([\s\S]*?)\n\}/g)) {
    const values = [];
    for (const [, list] of body.matchAll(/^\s*case\s+([^\n]+)$/gm)) {
      if (list.includes(':') || list.trimStart().startsWith('.')) continue; // switch cases, not declarations
      for (const item of list.split(',')) {
        const [, id, raw] = /^\s*`?(\w+)`?(?:\s*=\s*"([^"]*)")?\s*$/.exec(item) ?? [];
        if (id) values.push(raw ?? id);
      }
    }
    enums[name] = values;
  }
  return enums;
}

const swiftDir = join(packages, 'swiftui/Sources/EasyUI');
const swiftEnums = Object.assign(
  {},
  ...readdirSync(swiftDir)
    .filter((f) => f.endsWith('.swift'))
    .map((f) => parseSwiftEnums(readFileSync(join(swiftDir, f), 'utf8'))),
);

/** The TS types files must re-export the core array, never redefine it. */
function checkReExports(platform, dir) {
  const problems = [];
  for (const component of readdirSync(dir)) {
    const file = join(dir, component, `${component}.types.ts`);
    let source;
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    for (const [, name] of source.matchAll(/export const (\w+)\s*=\s*\[/g)) {
      problems.push(
        `${platform}: ${component}.types.ts redefines \`${name}\` — re-export it from @easy-ui/core`,
      );
    }
  }
  return problems;
}

const problems = [
  ...checkReExports('web', join(packages, 'web/src/components')),
  ...checkReExports('native', join(packages, 'native/src/components')),
];
const rows = [];

for (const [key, values] of Object.entries(contracts)) {
  const enumName = swiftEnumName(key);
  const swift = swiftEnums[enumName];
  if (!swift) {
    problems.push(`swiftui: missing enum ${enumName} for ${key}`);
    continue;
  }
  const same = swift.length === values.length && swift.every((v, i) => v === values[i]);
  rows.push(`  ${same ? '✔' : '✖'} ${key.padEnd(20)} ${values.join(' | ')}`);
  if (!same)
    problems.push(`swiftui: ${enumName} is [${swift.join(', ')}], core has [${values.join(', ')}]`);
}

console.log(
  `API parity — core ↔ web ↔ native ↔ SwiftUI (${Object.keys(contracts).length} contracts)`,
);
console.log(rows.join('\n'));
if (problems.length) {
  console.error(`\n✖ ${problems.length} parity problem(s):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('\n✔ All platforms expose identical variant contracts.');
