import stylelint from 'stylelint';

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint;

export const ruleName = 'easy/semantic-color-only';

export const messages = ruleMessages(ruleName, {
  rejected: (prop, name) =>
    `"${prop}" uses "${name}". Color properties may only reference Tier 2 color tokens (--easy-color-*, --easy-gradient-*; shorthands may also use --easy-size-*, --easy-space-*, --easy-focus-*, --easy-elevation-*), or a Tier 3 variable declared in this file that resolves to them.`,
});

/** Longhands whose whole value is a color: only color / gradient tokens are allowed. */
const PURE_COLOR_PROPERTY =
  /^(color|background-color|background-image|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?-color|outline-color|text-decoration-color|caret-color|fill|stroke|accent-color|column-rule-color)$/;

/** Shorthands that mix color with geometry (width, offset, blur). */
const SHORTHAND_PROPERTY =
  /^(background|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?|outline|box-shadow|text-shadow|text-decoration|column-rule)$/;

const PURE_ALLOWED = /^--easy-(color|gradient)-/;
const SHORTHAND_ALLOWED = /^--easy-(color|gradient|elevation|focus|size|space)-/;

const VAR_REFERENCE = /var\(\s*(--[a-zA-Z0-9-]+)/g;

/** Token namespaces emitted by @nathan115210/tokens; anything else under --easy-* is a Tier 3 component variable. */
const TOKEN_NAMESPACE =
  /^--easy-(color|gradient|elevation|focus|size|space|radius|typography|font|motion|grid|z|breakpoint|palette)-/;

/**
 * A Tier 3 variable (e.g. --easy-button-bg) is allowed when it is declared in the same stylesheet and every
 * declaration of it resolves — directly or through other local Tier 3 variables — only to allowed tokens.
 */
function resolvesToAllowed(name, allowed, tier3, cache) {
  if (allowed.test(name)) return true;
  if (TOKEN_NAMESPACE.test(name) || !tier3.has(name)) return false;
  if (cache.has(name)) return cache.get(name);
  cache.set(name, false); // cycle guard: a variable that reaches itself never resolves
  const resolves = tier3
    .get(name)
    .every((value) =>
      [...value.matchAll(VAR_REFERENCE)].every((m) =>
        resolvesToAllowed(m[1], allowed, tier3, cache),
      ),
    );
  cache.set(name, resolves);
  return resolves;
}

/** @type {import('stylelint').Rule} */
const rule = (primary) => (root, result) => {
  if (!validateOptions(result, ruleName, { actual: primary })) return;

  const tier3 = new Map();
  root.walkDecls(/^--easy-/, (decl) => {
    if (TOKEN_NAMESPACE.test(decl.prop)) return;
    if (!tier3.has(decl.prop)) tier3.set(decl.prop, []);
    tier3.get(decl.prop).push(decl.value);
  });

  const caches = new Map([
    [PURE_ALLOWED, new Map()],
    [SHORTHAND_ALLOWED, new Map()],
  ]);

  root.walkDecls((decl) => {
    const allowed = PURE_COLOR_PROPERTY.test(decl.prop)
      ? PURE_ALLOWED
      : SHORTHAND_PROPERTY.test(decl.prop)
        ? SHORTHAND_ALLOWED
        : null;
    if (!allowed) return;
    for (const match of decl.value.matchAll(VAR_REFERENCE)) {
      const name = match[1];
      if (!resolvesToAllowed(name, allowed, tier3, caches.get(allowed))) {
        report({
          message: messages.rejected(decl.prop, name),
          node: decl,
          result,
          ruleName,
          word: name,
        });
      }
    }
  });
};

rule.ruleName = ruleName;
rule.messages = messages;

export default createPlugin(ruleName, rule);
