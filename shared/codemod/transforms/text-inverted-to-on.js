/**
 * text-inverted-to-on — move foregrounds on filled brand surfaces to the explicit `on-*` tokens.
 *
 *   cssVars.color.textBrandInverted        → cssVars.color.textOnBrand          (web TS tokens)
 *   theme.color.text.brandInverted         → theme.color.text.onBrand           (React Native theme)
 *   'var(--easy-color-text-brand-inverted)' → 'var(--easy-color-text-on-brand)' (strings, template literals)
 *   …and the same for icon-*.
 *
 * `*-default-inverted` / `*-default-fixed` are NOT rewritten: the right on-* token depends on the fill underneath
 * (alert, positive, information, neutral, warning). Those, and any old name in a form this transform does not
 * recognise (such as `const { brandInverted } = theme.color.text`), are reported with their location instead.
 */
const RENAMES = {
  textBrandInverted: 'textOnBrand',
  iconBrandInverted: 'iconOnBrand',
};
const NESTED_RENAMES = { brandInverted: 'onBrand' }; // theme.color.{text,icon}.brandInverted
const CSS_VARS = [
  ['--easy-color-text-brand-inverted', '--easy-color-text-on-brand'],
  ['--easy-color-icon-brand-inverted', '--easy-color-icon-on-brand'],
];
const AMBIGUOUS =
  /\b(text|icon)Default(Inverted|Fixed)\b|\.(text|icon)\.default(Inverted|Fixed)\b|--easy-color-(text|icon)-default-(inverted|fixed)\b/;

/** Old names that only a syntax check can tell apart from local variables. */
const LEGACY_KEY =
  /^((text|icon)Brand|(text|icon)Default|brand|default)Inverted$|^((text|icon)D|d)efaultFixed$/;
/** Cheap test that lets files without any old name skip parsing. */
const CANDIDATE = /(brand|default)-?(inverted|fixed)/i;

const replaceCssVars = (value) =>
  CSS_VARS.reduce((out, [from, to]) => out.split(from).join(to), value);

const keyName = (node, computed) => {
  if (node?.type === 'StringLiteral') return node.value;
  return node?.type === 'Identifier' && !computed ? node.name : null;
};
const isObjectProperty = (node) => node?.type === 'ObjectProperty' || node?.type === 'Property';

module.exports = function transformer(file, api) {
  if (!CANDIDATE.test(file.source)) return undefined;
  const j = api.jscodeshift;
  const root = j(file.source);
  let changed = false;

  // 1. Member access, plain or optional: x.textBrandInverted, x['textBrandInverted'], x?.text?.brandInverted.
  const renameMember = (path) => {
    const { property, computed, object } = path.node;
    const name = keyName(property, computed);
    const parent = keyName(object.property, object.computed);
    const next =
      RENAMES[name] ?? (parent === 'text' || parent === 'icon' ? NESTED_RENAMES[name] : null);
    if (!next) return;
    path.node.property = computed ? j.stringLiteral(next) : j.identifier(next);
    changed = true;
  };
  root.find(j.MemberExpression).forEach(renameMember);
  root.find(j.OptionalMemberExpression).forEach(renameMember);

  // 2. Destructuring: { textBrandInverted }, { text: { brandInverted } }, with aliases and defaults.
  root.find(j.ObjectPattern).forEach((path) => {
    const holder = path.parent.node.type === 'AssignmentPattern' ? path.parent.parent : path.parent;
    const parent = isObjectProperty(holder.node)
      ? keyName(holder.node.key, holder.node.computed)
      : null;
    for (const prop of path.node.properties) {
      if (!isObjectProperty(prop)) continue;
      const name = keyName(prop.key, prop.computed);
      const next =
        RENAMES[name] ?? (parent === 'text' || parent === 'icon' ? NESTED_RENAMES[name] : null);
      if (!next) continue;
      // The value keeps its local name and default, so the rest of the file still compiles.
      prop.key = j.identifier(next);
      prop.computed = false;
      prop.shorthand = false;
      changed = true;
    }
  });

  // 3. CSS custom properties inside strings and template literals.
  root.find(j.StringLiteral).forEach((path) => {
    const next = replaceCssVars(path.node.value);
    if (next !== path.node.value) {
      path.replace(j.stringLiteral(next));
      changed = true;
    }
  });
  root.find(j.TemplateElement).forEach((path) => {
    const { raw, cooked } = path.node.value;
    const nextRaw = replaceCssVars(raw);
    if (nextRaw !== raw) {
      path.node.value = { raw: nextRaw, cooked: cooked == null ? cooked : replaceCssVars(cooked) };
      changed = true;
    }
  });

  // 4. Report what needs a human decision.
  const output = changed ? root.toSource({ quote: 'single' }) : file.source;
  const report = typeof api.report === 'function' ? api.report : (message) => console.warn(message);
  const lines = new Set();
  output.split('\n').forEach((line, i) => {
    if (AMBIGUOUS.test(line)) lines.add(i + 1);
  });
  const result = changed ? j(output) : root;
  const flag = (name, node) => {
    if (LEGACY_KEY.test(name)) lines.add(node.loc.start.line);
  };
  result.find(j.StringLiteral).forEach(({ node }) => flag(node.value, node));
  for (const type of [j.MemberExpression, j.OptionalMemberExpression])
    result
      .find(type)
      .forEach(({ node }) => flag(keyName(node.property, node.computed), node.property));
  result.find(j.ObjectPattern).forEach(({ node }) => {
    for (const prop of node.properties)
      if (isObjectProperty(prop)) flag(keyName(prop.key, prop.computed), prop.key);
  });
  for (const line of [...lines].sort((a, b) => a - b)) {
    report(
      `${file.path}:${line}: old *-inverted/*-fixed name left unchanged — pick the text-on-<fill> or icon-on-<fill> token for the surface underneath (e.g. text-on-alert-bold).`,
    );
  }

  return changed ? output : undefined;
};

module.exports.parser = 'tsx';
module.exports.replaceCssVars = replaceCssVars;
module.exports.AMBIGUOUS = AMBIGUOUS;
