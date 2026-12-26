# Layer 1 — Global Code Factory Rule

Short rule for every AI tool's **global** instructions, so a brand-new `~/dev/easy-*` repo follows the contract
before it has any file of its own. Details live in Layer 2, [`easy-ui-consumer.md`](easy-ui-consumer.md).

> **Authoritative version:** `instructions/code-factory.md` in the private `nathan-home` repo. The block below is a public
> summary for machines without that repo. Change the rule there first, then update this copy; if they differ, that file
> wins.

| Layer | Where                                    | Holds                                         |
| ----- | ---------------------------------------- | --------------------------------------------- |
| 1     | Global rules of each AI tool             | The block below                               |
| 2     | `easy-ui/docs/ai-rules/easy-ui-consumer` | The full workflow (single source of truth)    |
| 3     | `AGENTS.md` of each Feature repo         | A pointer to Layer 2, written by the sync CLI |

## The rule

```markdown
# Code Factory

Applies only to the `easy-*` product line under `~/dev/`, including future `easy-*` repos.

- **Core Department** (shared platforms, no product logic): UI Team → `~/dev/easy-ui`;
  API Team (future) → `~/dev/easy-api`; Tools Team (future) → `~/dev/easy-tools`.
- **Feature Department** (products): every other `easy-*` repo.
- **One-way dependency, `Feature → Core`**: Core never imports from Feature or contains product rules or names.
  Feature never forks or copies Core code or hardcodes raw design values.
- **Role switching**: when a Feature repo needs a reusable capability Core lacks, do not hack around it. Announce
  `[Role Switch: Feature (<repo>) → Core / <Team> (<core-repo>)]`, contribute it by PR in the Core repo under Core
  quality standards, then announce the switch back.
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
