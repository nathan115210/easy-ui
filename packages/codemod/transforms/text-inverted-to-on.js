/**
 * text-inverted-to-on — move foregrounds on filled brand surfaces to the explicit `on-*` tokens.
 *
 *   cssVars.color.textBrandInverted        → cssVars.color.textOnBrand          (web TS tokens)
 *   theme.color.text.brandInverted         → theme.color.text.onBrand           (React Native theme)
 *   'var(--easy-color-text-brand-inverted)' → 'var(--easy-color-text-on-brand)' (strings, template literals)
 *   …and the same for icon-*.
 *
 * `*-default-inverted` / `*-default-fixed` are NOT rewritten: the right on-* token depends on the fill underneath
 * (alert, positive, information, neutral, warning). Each occurrence is reported with its location instead.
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

const replaceCssVars = (value) =>
  CSS_VARS.reduce((out, [from, to]) => out.split(from).join(to), value);

module.exports = function transformer(file, api) {
  const j = api.jscodeshift;
  const root = j(file.source);
  let changed = false;

  const propertyName = (node) => (node && node.type === 'Identifier' ? node.name : null);

  // 1. Flat names: obj.textBrandInverted, { textBrandInverted } destructuring, object keys.
  root.find(j.MemberExpression).forEach((path) => {
    const { property, computed, object } = path.node;
    if (computed) return;
    const name = propertyName(property);
    if (RENAMES[name]) {
      property.name = RENAMES[name];
      changed = true;
      return;
    }
    // 2. Nested RN theme: <x>.text.brandInverted / <x>.icon.brandInverted
    const parentName =
      object.type === 'MemberExpression' && !object.computed ? propertyName(object.property) : null;
    if (NESTED_RENAMES[name] && (parentName === 'text' || parentName === 'icon')) {
      property.name = NESTED_RENAMES[name];
      changed = true;
    }
  });

  root.find(j.ObjectPattern).forEach((path) => {
    for (const prop of path.node.properties) {
      if (prop.type !== 'ObjectProperty' && prop.type !== 'Property') continue;
      const name = propertyName(prop.key);
      if (!RENAMES[name]) continue;
      const local = prop.value && prop.value.type === 'Identifier' ? prop.value.name : name;
      prop.key = j.identifier(RENAMES[name]);
      // keep the local binding name so the rest of the file still compiles
      prop.value = j.identifier(local);
      prop.shorthand = local === RENAMES[name];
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
  output.split('\n').forEach((line, i) => {
    if (AMBIGUOUS.test(line)) {
      report(
        `${file.path}:${i + 1}: "*-default-inverted/fixed" left unchanged — pick text-on-<fill> for the surface underneath (e.g. text-on-alert-bold).`,
      );
    }
  });

  return changed ? output : undefined;
};

module.exports.parser = 'tsx';
module.exports.replaceCssVars = replaceCssVars;
module.exports.AMBIGUOUS = AMBIGUOUS;
