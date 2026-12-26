#!/usr/bin/env node
/**
 * easy-ui-codemod <transform> <paths…> [--dry]
 *
 * JS/TS files go through jscodeshift (parser: tsx). CSS/SCSS files get the same CSS-variable rename, since
 * jscodeshift does not parse stylesheets. Transforms: text-inverted-to-on.
 */
const { lstatSync, readdirSync, readFileSync, writeFileSync } = require('node:fs');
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
const SKIP = new Set(['node_modules', 'dist', 'build', 'coverage', 'storybook-static']);
const files = [];
const walk = (p) => {
  const s = lstatSync(p);
  if (s.isSymbolicLink()) return;
  if (s.isDirectory()) {
    for (const entry of readdirSync(p))
      if (!SKIP.has(entry) && !entry.startsWith('.')) walk(join(p, entry));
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
      console.log(`REP ${file}:${i + 1}: old *-inverted/*-fixed name left unchanged.`);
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
    '--stdin', // a large repository would overflow the argument list
    '--parser=tsx',
    '--extensions=js,jsx,ts,tsx,mjs,cjs,mts,cts',
  ];
  if (dry) args.push('--dry', '--print');
  status =
    spawnSync(process.execPath, args, {
      input: code.join('\n'),
      stdio: ['pipe', 'inherit', 'inherit'],
    }).status ?? 1;
}
console.log(
  `\n${styles.length} stylesheet(s) scanned, ${styleChanges} ${dry ? 'would change' : 'changed'}.`,
);
process.exit(status);
