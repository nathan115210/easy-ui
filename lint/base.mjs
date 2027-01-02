/** ESLint rules for every project. Copies go into public repos: no private names, links or paths. See README.md. */

/** @type {import("eslint").Rule.RuleModule} */
const swallowedError = {
  meta: {
    type: "problem",
    docs: { description: "Disallow a catch that does nothing" },
    messages: {
      empty: "This catch hides the error. Fix: handle it, log it with context, or remove the try and let the caller see it.",
    },
    schema: [],
  },
  create: context => ({
    CatchClause(node) {
      if (node.body.body.length === 0) context.report({ node, messageId: "empty" });
    },
  }),
};

/** @type {import("eslint").Linter.Config[]} */
export default [
  {
    name: "shared",
    plugins: { shared: { rules: { "swallowed-error": swallowedError } } },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: { "shared/swallowed-error": "error" },
  },
];
