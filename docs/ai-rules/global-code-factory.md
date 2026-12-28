# Layer 1 — Global Code Factory Rule

Short rule for every AI tool's **global** instructions, so a brand-new `~/dev/easy-*` repo follows the contract
before it has any file of its own. Details live in Layer 2, [`easy-ui-consumer.md`](easy-ui-consumer.md).

> **Authoritative version:** `docs/workflows/code-factory/code-factory.md` in the private `nathan-home` repo. The block below is a public
> summary for machines without that repo. Change the rule there first, then update this copy; if they differ, that file
> wins.

| Layer | Where                                    | Holds                                         |
| ----- | ---------------------------------------- | --------------------------------------------- |
| 1     | Global rules of each AI tool             | The block below                               |
| 2     | `easy-ui/docs/ai-rules/easy-ui-consumer` | The full workflow (single source of truth)    |
| 3     | `AGENTS.md` of each Product repo         | A pointer to Layer 2, written by the sync CLI |

## The rule

```markdown
# Code Factory

Applies only to the `easy-*` product line under `~/dev/`, including future `easy-*` repos.

- **Core Department** (shared platforms, no product logic): UI Team → `~/dev/easy-ui`;
  API Team (future) → `~/dev/easy-api`; Tools Team (future) → `~/dev/easy-tools`.
- **Product Department** (products): every other `easy-*` repo.
- **One-way dependency, `Product → Core`**: Core never imports from Product or contains product rules or names.
  Product never forks or copies Core code or hardcodes raw design values.
- When a Product repo needs a reusable component, follow the Draft, sign-off and release steps in the consumer guide. Keep dependent tickets blocked until release.
- **Before any UI/UX work** in an `easy-*` repo, read `~/dev/easy-ui/docs/ai-rules/easy-ui-consumer.md`.
  If it is missing, say so.
```

## Where to install it

On a machine set up by `~/dev/nathan-home`, **it is already installed**: the authoritative file is compiled into one file
that the paths below link to. Do not paste a second copy into them.

| Tool        | Global rules path                                             |
| ----------- | ------------------------------------------------------------- |
| Claude Code | `~/.claude/CLAUDE.md`                                         |
| Codex       | `~/.codex/AGENTS.md`                                          |
| Antigravity | `~/.gemini/config/rules/AGENTS.md`                            |
| Copilot CLI | `~/.copilot/copilot-instructions.md`                          |
| Ollama      | No global file: pass the block as (part of) the system prompt |

On any other machine, paste the block into the file of each tool in use.
