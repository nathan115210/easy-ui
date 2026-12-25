#!/usr/bin/env node
/**
 * easy-ui-codemod <transform> <paths…> [--dry]
 *
 * JS/TS files go through jscodeshift (parser: tsx). CSS/SCSS files get the same CSS-variable rename, since
 * jscodeshift does not parse stylesheets. Transforms: text-inverted-to-on.
 */
const { readdirSync, readFileSync, statSync, writeFileSync } = require('node:fs');
const { join, extname } = require('node:path');
const { spawnSync } = require('node:child_process');

const TRANSFORMS = readdirSync(join(__dirname, '..', 'transforms')).map((f) =>
  f.replace(/\.js$/, ''),
);
const [name, ...rest] = process.argv.slice(2);
const dry = rest.includes('--dry');
const paths = rest.filter((arg) => !arg.startsWith('--'));

if (!TRANSFORMS.includes(name) || paths.length === 0) {
  console.error(`Usage: easy-ui-codemod <${TRANSFORMS.join('|')}> <paths…> [--dry]`);
  process.exit(1);
}

const transformPath = join(__dirname, '..', 'transforms', `${name}.js`);
const transform = require(transformPath);

const CODE = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.mts', '.cts']);
const STYLES = new Set(['.css', '.scss']);
const files = [];
const walk = (p) => {
  const s = statSync(p);
  if (s.isDirectory()) {
    for (const entry of readdirSync(p))
      if (entry !== 'node_modules' && !entry.startsWith('.')) walk(join(p, entry));
  } else files.push(p);
};
paths.forEach(walk);

const styles = files.filter((f) => STYLES.has(extname(f)));
let styleChanges = 0;
for (const file of styles) {
  const source = readFileSync(file, 'utf8');
  const next = transform.replaceCssVars(source);
  if (next !== source) {
    styleChanges++;
    if (!dry) writeFileSync(file, next);
    console.log(`${dry ? 'would update' : 'updated'} ${file}`);
  }
  next.split('\n').forEach((line, i) => {
    if (transform.AMBIGUOUS.test(line))
      console.log(`REP ${file}:${i + 1}: "*-default-inverted/fixed" left unchanged.`);
  });
}

const code = files.filter((f) => CODE.has(extname(f)));
let status = 0;
if (code.length) {
  const bin = require.resolve('jscodeshift/bin/jscodeshift.js');
  const args = [
    bin,
    '-t',
    transformPath,
    '--parser=tsx',
    '--extensions=js,jsx,ts,tsx,mjs,cjs,mts,cts',
  ];
  if (dry) args.push('--dry', '--print');
  status = spawnSync(process.execPath, [...args, ...code], { stdio: 'inherit' }).status ?? 1;
}
console.log(
  `\n${styles.length} stylesheet(s) scanned, ${styleChanges} ${dry ? 'would change' : 'changed'}.`,
);
process.exit(status);
