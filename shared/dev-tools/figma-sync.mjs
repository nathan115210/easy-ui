#!/usr/bin/env node
/**
 * Tokens → Figma Variables payload, written to shared/tokens/dist/figma/. Nothing is sent to Figma.
 *
 * Collections: "Colour - Primitives" (mode Value), "Colour - Semantics" (Light / Dark, aliases to primitives),
 * "Spacing & Radius" (mode Value). Variables carry Web and iOS code syntax so Dev Mode shows the real token.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { radius, space } from '@nathan115210/tokens';
import { parseColor } from '../tokens/color.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const tokensDist = join(here, '..', 'tokens', 'dist');
const OUT = join(tokensDist, 'figma', 'variables.payload.json');

const readJson = (file) => JSON.parse(readFileSync(join(tokensDist, file), 'utf8'));
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** Figma channels run 0–1. */
function rgba(value) {
  const { r, g, b, a } = parseColor(value);
  return { r: r / 255, g: g / 255, b: b / 255, a };
}

const SCOPES = {
  background: ['FRAME_FILL', 'SHAPE_FILL'],
  text: ['TEXT_FILL'],
  icon: ['SHAPE_FILL', 'STROKE_COLOR'],
  border: ['STROKE_COLOR'],
};

export function buildPayload() {
  const { palette } = readJson('json/palette.json');
  const semantic = readJson('json/semantic-colors.json');

  const payload = {
    variableCollections: [],
    variableModes: [],
    variables: [],
    variableModeValues: [],
  };
  const collection = (id, name, modes) => {
    payload.variableCollections.push({ action: 'CREATE', id, name, initialModeId: modes[0].id });
    modes.forEach((mode, i) =>
      payload.variableModes.push({
        action: i === 0 ? 'UPDATE' : 'CREATE',
        id: mode.id,
        name: mode.name,
        variableCollectionId: id,
      }),
    );
  };

  // 1. Primitives — hidden from publishing; designers pick semantics.
  collection('col-primitives', 'Colour - Primitives', [{ id: 'mode-value', name: 'Value' }]);
  for (const [scale, steps] of Object.entries(palette)) {
    for (const [step, token] of Object.entries(steps)) {
      const id = `var-${scale}-${step}`;
      payload.variables.push({
        action: 'CREATE',
        id,
        name: `${scale}/${step}`,
        variableCollectionId: 'col-primitives',
        resolvedType: 'COLOR',
        hiddenFromPublishing: true,
        scopes: [],
        description: token.$extensions['com.easy-ui.oklch'],
      });
      payload.variableModeValues.push({
        variableId: id,
        modeId: 'mode-value',
        value: rgba(token.$value),
      });
    }
  }

  // 2. Semantics — Light / Dark aliases to primitives.
  collection('col-semantics', 'Colour - Semantics', [
    { id: 'mode-light', name: 'Light' },
    { id: 'mode-dark', name: 'Dark' },
  ]);
  for (const color of semantic) {
    const id = `var-${color.name}`;
    const [group, ...rest] = color.name.split('-');
    payload.variables.push({
      action: 'CREATE',
      id,
      name: `${group}/${rest.join('-')}`,
      variableCollectionId: 'col-semantics',
      resolvedType: 'COLOR',
      scopes: SCOPES[group] ?? ['ALL_FILLS'],
      description: color.description,
      codeSyntax: { WEB: `var(${color.cssVar})`, iOS: `EasyColor.${camel(color.name)}` },
    });
    for (const [mode, ref] of [
      ['mode-light', color.lightRef],
      ['mode-dark', color.darkRef],
    ]) {
      payload.variableModeValues.push({
        variableId: id,
        modeId: mode,
        value: { type: 'VARIABLE_ALIAS', id: `var-${ref}` },
      });
    }
  }

  // 3. Spacing & radius.
  collection('col-spacing', 'Spacing & Radius', [{ id: 'mode-spacing', name: 'Value' }]);
  for (const [prefix, scale, scopes] of [
    ['space', space, ['GAP', 'WIDTH_HEIGHT']],
    ['radius', radius, ['CORNER_RADIUS']],
  ]) {
    for (const [key, value] of Object.entries(scale)) {
      const id = `var-${prefix}-${key}`;
      payload.variables.push({
        action: 'CREATE',
        id,
        name: `${prefix}/${key}`,
        variableCollectionId: 'col-spacing',
        resolvedType: 'FLOAT',
        scopes,
        codeSyntax: {
          WEB: `var(--easy-${prefix}-${key})`,
          iOS: `Easy${prefix === 'space' ? 'Spacing' : 'Radius'}.${key}`,
        },
      });
      payload.variableModeValues.push({ variableId: id, modeId: 'mode-spacing', value });
    }
  }

  // Every alias must point at a primitive that exists.
  const ids = new Set(payload.variables.map((v) => v.id));
  for (const mv of payload.variableModeValues) {
    if (mv.value?.type === 'VARIABLE_ALIAS' && !ids.has(mv.value.id)) {
      throw new Error(`Alias ${mv.variableId} → ${mv.value.id} has no primitive`);
    }
  }
  return payload;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const payload = buildPayload();
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(payload, null, 2) + '\n');

  const count = (col) => payload.variables.filter((v) => v.variableCollectionId === col).length;
  console.log('Figma Variables payload');
  console.log(`  Colour - Primitives : ${count('col-primitives')} variables (mode Value)`);
  console.log(
    `  Colour - Semantics  : ${count('col-semantics')} variables (modes Light, Dark → aliases)`,
  );
  console.log(`  Spacing & Radius    : ${count('col-spacing')} variables`);
  console.log(`  Written to ${OUT}`);
}
