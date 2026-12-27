import assert from 'node:assert/strict';
import { test } from 'node:test';
import { radius, semanticColors, space } from '@nathan115210/tokens';
import { buildPayload } from './figma-sync.mjs';

const { variables, variableModeValues } = buildPayload();
const values = (id) => variableModeValues.filter((v) => v.variableId === id).map((v) => v.value);
const inCollection = (id) => variables.filter((v) => v.variableCollectionId === id);

test('covers every semantic color, space and radius token', () => {
  assert.equal(inCollection('col-semantics').length, semanticColors.length);
  assert.equal(
    inCollection('col-spacing').length,
    Object.keys(space).length + Object.keys(radius).length,
  );
  assert.deepEqual(values('var-space-m'), [space.m]);
});

test('primitives use 0–1 channels and semantics alias them per mode', () => {
  assert.deepEqual(values('var-grey-white'), [{ r: 1, g: 1, b: 1, a: 1 }]);
  assert.deepEqual(values('var-text-default'), [
    { type: 'VARIABLE_ALIAS', id: 'var-grey-0' },
    { type: 'VARIABLE_ALIAS', id: 'var-grey-100' },
  ]);
});
