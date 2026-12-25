#!/usr/bin/env node
/**
 * WCAG 2.2 AA contrast check for every semantic pairing the components use, in Light and Dark.
 *   text  ≥ 4.5:1 (SC 1.4.3)      ui ≥ 3.0:1 (SC 1.4.11 — borders, focus rings, icons, control boundaries)
 * Disabled states are exempt (SC 1.4.3 "incidental"). Reads @easy-ui/tokens dist/json/semantic-colors.json.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(here, '..', 'tokens', 'dist', 'json', 'semantic-colors.json');

export const TEXT = 4.5;
export const UI = 3;

/** [foreground, background, minimum, where it is used] */
export const PAIRS = [
  // Body copy on every surface
  ...['background-base', 'background-elevated', 'background-floating', 'background-medium'].flatMap(
    (bg) => [
      ['text-default', bg, TEXT, 'body text'],
      ['text-medium', bg, TEXT, 'secondary text, TextField hint'],
    ],
  ),
  ...['background-base', 'background-elevated', 'background-floating'].flatMap((bg) => [
    ['text-brand', bg, TEXT, 'links, ghost/secondary Button'],
    ['text-brand-hover', bg, TEXT, 'link hover'],
    ['text-negative', bg, TEXT, 'TextField error, destructive ghost'],
    ['text-positive', bg, TEXT, 'positive message'],
    ['text-warning', bg, TEXT, 'warning message'],
    ['icon-default', bg, UI, 'icons'],
    ['icon-medium', bg, UI, 'secondary icons'],
    ['icon-subtle', bg, UI, 'subtle icons (TextField slots)'],
    ['icon-brand', bg, UI, 'brand icons'],
    ['icon-negative', bg, UI, 'error icon'],
    ['icon-positive', bg, UI, 'success icon'],
    ['border-default', bg, UI, 'TextField boundary'],
    ['border-default-hover', bg, UI, 'TextField hover boundary'],
    ['border-default-focus', bg, UI, 'focus ring'],
    ['border-brand', bg, UI, 'secondary Button boundary'],
    ['border-negative', bg, UI, 'TextField error boundary'],
    ['border-positive', bg, UI, 'positive boundary'],
    ['background-brand', bg, UI, 'primary Button boundary'],
    ['background-alert-bold', bg, UI, 'destructive Button boundary'],
  ]),
  ...['background-base', 'background-elevated', 'background-floating'].flatMap((bg) => [
    ['text-info', bg, TEXT, 'info message'],
    ['icon-info', bg, UI, 'info icon'],
  ]),
  // Text and icons on filled surfaces: every background-*-bold has an explicit on-* foreground.
  ...[
    ['brand', 'background-brand', 'primary Button, brand bold Badge'],
    ['brand', 'background-brand-hover', 'primary Button hover'],
    ['alert-bold', 'background-alert-bold', 'destructive Button, negative bold Badge'],
    ['alert-bold', 'background-alert-bold-hover', 'destructive Button hover'],
    ['warning-bold', 'background-warning-bold', 'warning bold Badge'],
    ['positive-bold', 'background-positive-bold', 'positive bold Badge'],
    ['information-bold', 'background-information-bold', 'info bold Badge'],
    ['neutral-bold', 'background-neutral-bold', 'neutral bold Badge'],
  ].flatMap(([on, bg, usage]) => [
    [`text-on-${on}`, bg, TEXT, usage],
    [`icon-on-${on}`, bg, UI, `${usage} (icon)`],
  ]),
  // Legacy foregrounds kept for compatibility (deprecated in favour of text-on-*).
  ['text-brand-inverted', 'background-brand', TEXT, 'legacy primary label'],
  ['text-default-inverted', 'background-alert-bold', TEXT, 'legacy destructive label'],
  ['text-default-fixed', 'background-warning-bold', TEXT, 'legacy warning label'],
  ['text-default-fixed', 'background-default-fixed', TEXT, 'fixed light surface'],
  // Filled controls must stand out from the page (SC 1.4.11).
  ...['background-base', 'background-elevated'].flatMap((bg) => [
    ['background-alert-bold-hover', bg, UI, 'destructive Button hover boundary'],
    ['background-information-bold', bg, UI, 'info bold Badge boundary'],
  ]),
  // Subtle badges and selected states
  ['text-default', 'background-neutral-subtle', TEXT, 'neutral subtle Badge'],
  ['text-brand-selected', 'background-default-selected', TEXT, 'brand subtle Badge'],
  ['text-info', 'background-information-subtle', TEXT, 'info subtle Badge'],
  ['text-positive', 'background-positive-subtle', TEXT, 'positive subtle Badge'],
  ['text-warning', 'background-warning-subtle', TEXT, 'warning subtle Badge'],
  ['text-negative', 'background-alert-subtle', TEXT, 'negative subtle Badge'],
  ['text-default', 'background-default-hover', TEXT, 'ghost Button / Card hover'],
  ['text-brand', 'background-default-hover', TEXT, 'ghost Button hover label'],
  ['text-brand-selected', 'background-default-selected', TEXT, 'selected row'],
  ['text-default', 'background-medium-hover', TEXT, 'medium surface hover'],
  // The focus ring sits 2px outside the control (outline-offset), so it is checked against surfaces above.
];

/* ------------------------------------------------------------------------ */

function parse(value) {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const m = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/i.exec(value);
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  throw new Error(`Unsupported color: ${value}`);
}

/** Alpha-composite fg over an opaque bg. */
const over = ([r, g, b, a], [R, G, B]) => [
  r * a + R * (1 - a),
  g * a + G * (1 - a),
  b * a + B * (1 - a),
  1,
];

const channel = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

export function contrast(fg, bg, base = [255, 255, 255, 1]) {
  const background = over(parse(bg), base);
  const foreground = over(parse(fg), background);
  const [l1, l2] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

export function check(colors) {
  const byName = new Map(colors.map((c) => [c.name, c]));
  const results = [];
  for (const mode of ['light', 'dark']) {
    const base = parse(byName.get('background-base')[mode]);
    for (const [fg, bg, min, usage] of PAIRS) {
      const f = byName.get(fg);
      const b = byName.get(bg);
      if (!f || !b) throw new Error(`Unknown token in pair: ${fg} on ${bg}`);
      const ratio = contrast(f[mode], b[mode], base);
      results.push({
        mode,
        fg,
        bg,
        min,
        usage,
        ratio,
        pass: ratio >= min,
        fgValue: f[mode],
        bgValue: b[mode],
      });
    }
  }
  return results;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let colors;
  try {
    colors = JSON.parse(readFileSync(SOURCE, 'utf8'));
  } catch {
    console.error(`✖ ${SOURCE} not found. Run "npm run build -w @easy-ui/tokens" first.`);
    process.exit(1);
  }
  const results = check(colors);
  const failures = results.filter((r) => !r.pass);
  const pad = (s, n) => String(s).padEnd(n);

  for (const mode of ['light', 'dark']) {
    const rows = results.filter((r) => r.mode === mode);
    const lowest = [...rows].sort((a, b) => a.ratio / a.min - b.ratio / b.min).slice(0, 5);
    console.log(
      `\n${mode.toUpperCase()} — ${rows.filter((r) => r.pass).length}/${rows.length} pairs pass. Tightest:`,
    );
    for (const r of lowest) {
      console.log(
        `  ${r.pass ? '✔' : '✖'} ${r.ratio.toFixed(2)}:1 (≥${r.min}) ${pad(r.fg, 24)} on ${pad(r.bg, 30)} ${r.usage}`,
      );
    }
  }

  if (failures.length) {
    console.error(`\n✖ ${failures.length} WCAG 2.2 AA contrast failure(s):`);
    for (const r of failures) {
      console.error(
        `  [${r.mode}] ${r.fg} (${r.fgValue}) on ${r.bg} (${r.bgValue}) = ${r.ratio.toFixed(2)}:1, needs ${r.min}:1 — ${r.usage}`,
      );
    }
    process.exit(1);
  }
  console.log(`\n✔ WCAG 2.2 AA: all ${results.length} pairings pass in Light and Dark.`);
}
