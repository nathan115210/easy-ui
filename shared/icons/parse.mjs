/** SVG source → validated icon data → SwiftUI path code. */

/** Numbers each command takes; M and L may repeat their pair. */
const ARITY = { M: 2, L: 2, H: 1, V: 1, C: 6, Z: 0 };

const pascal = (name) => name.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());
export const camel = (name) => pascal(name).replace(/^./, (c) => c.toLowerCase());

export function parseIcon(file, svg) {
  const fail = (message) => {
    throw new Error(`${file}: ${message}`);
  };
  if (!svg.includes('viewBox="0 0 32 32"')) fail('viewBox must be 0 0 32 32');
  const elements = [...svg.matchAll(/<(\w+)\b[^>]*?>/g)].filter((m) => m[1] !== 'svg');
  const invalid = elements.filter((m) => m[1] !== 'path');
  if (invalid.length)
    fail(`only <path> is allowed, found <${invalid.map((m) => m[1]).join('>, <')}>`);
  if (/\stransform=/.test(svg)) fail('transform is not supported, flatten it into the path');
  if (!elements.length) fail('no <path> found');
  const paths = elements.map(([tag]) => {
    const d = /\sd="([^"]+)"/.exec(tag)?.[1];
    if (!d) fail(`cannot read d="…" from ${tag}`);
    try {
      commands(d);
    } catch (error) {
      fail(error.message);
    }
    return d;
  });
  const name = file.replace(/\.svg$/, '');
  return { name, component: `${pascal(name)}Icon`, paths };
}

/** Split an absolute M/L/H/V/C/Z path into commands with numeric args; throws on anything else. */
export function commands(d) {
  const bad = /[^MLHVCZ0-9.\s,-]/.exec(d);
  if (bad) throw new Error(`unsupported path command "${bad[0]}" (use absolute M/L/H/V/C/Z)`);
  if (!/^\s*M/.test(d)) throw new Error(`path must start with M: "${d}"`);
  return [...d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)].map(([, cmd, rest]) => {
    const args = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const arity = ARITY[cmd];
    if (arity ? !args.length || args.length % arity : args.length)
      throw new Error(`"${cmd}${rest.trimEnd()}" has ${args.length} numbers`);
    return { cmd, args };
  });
}

const n = (v) => `${+v.toFixed(4)}`;
const pt = (x, y) => `p(${n(x)}, ${n(y)})`;

export function swiftPath(d) {
  const lines = [];
  let [x, y] = [0, 0];
  let start = [0, 0];
  for (const { cmd, args } of commands(d)) {
    if (cmd === 'Z') {
      lines.push('path.closeSubpath()');
      [x, y] = start;
    }
    for (let i = 0; i < args.length; i += ARITY[cmd]) {
      const a = args.slice(i, i + ARITY[cmd]);
      if (cmd === 'H') x = a[0];
      else if (cmd === 'V') y = a[0];
      else [x, y] = a.slice(-2);
      if (cmd === 'M' && i === 0) {
        start = [x, y];
        lines.push(`path.move(to: ${pt(x, y)})`);
      } else if (cmd === 'C') {
        lines.push(
          `path.addCurve(to: ${pt(x, y)}, control1: ${pt(a[0], a[1])}, control2: ${pt(a[2], a[3])})`,
        );
      } else {
        lines.push(`path.addLine(to: ${pt(x, y)})`);
      }
    }
  }
  return lines;
}
