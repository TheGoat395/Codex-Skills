# Compatibility

Codex Premium Website Skills is built for Codex first and organized around portable `SKILL.md` folders. Install the complete selected folders, including their references, scripts, and assets. Optional Cursor rules and Gemini context adapters summarize the standards without installing the full skills.

## Support Matrix

| Tool | Support Level | Recommended Path |
|---|---|---|
| Codex | Native supported | Use `scripts/install_skills.py` to install `public-core` or focused collections. |
| Grok Build | Native-compatible | Use `~/.grok/skills/` for Terminal UI or `~/.agents/skills/` for both local surfaces. See [Grok Build setup](adapters/grok-build/README.md) for project paths. |
| Claude Code | Native-compatible | Install selected folders into `~/.claude/skills/` or `.claude/skills/`. |
| Cursor | Native-compatible; optional summary adapter | Install into `~/.cursor/skills/` or `.cursor/skills/`; optionally use the rule summary in `adapters/cursor/`. |
| Gemini CLI | Native-compatible; optional summary adapter | Install into `~/.gemini/skills/` or `.gemini/skills/`; optionally use the context summary in `adapters/gemini-cli/`. |
| Generic `SKILL.md` agents | Portable with review | Copy selected `skills/<name>/` folders into the agent's expected skill directory. |

## Support Levels

| Level | Meaning |
|---|---|
| Native supported | The repo includes a tested install path for this tool. |
| Native-compatible | The tool understands the skill-folder format. This does not certify runtime behavior of every skill in that tool. |
| Summary adapter | An optional compact rule or context pack, not a full replacement for the skill folders. |
| Portable with review | The `SKILL.md` content is reusable, but the user's agent may need its own installer or folder layout. |

## Recommended Starting Points

| User Goal | Start Here |
|---|---|
| Better website output in Codex | `python3 scripts/install_skills.py --collection taste-and-build-gates` |
| Evidence-led engineering in Grok Build | [Grok Build setup](adapters/grok-build/README.md) |
| Claude Code native skills | [Claude Code setup](adapters/claude-code/README.md) |
| Cursor native skills or optional rules summary | [Cursor setup](adapters/cursor/README.md) |
| Gemini CLI native skills or optional context summary | [Gemini CLI setup](adapters/gemini-cli/README.md) |
| Evidence-led reasoning and agent quality | `python3 scripts/install_skills.py --collection agent-quality-core` |
| Browse the public core | `CATALOG.md` |

## Tool Notes

Use a version that supports the documented skill features. Each host can expose different tools, permissions, and execution environments.

### Codex

Codex is the primary supported environment. The installer copies selected public skills into `~/.codex/skills`, skips existing skills by default, supports `--dry-run`, and backs up replaced skills when `--replace` is used.

### Grok Build

The Terminal UI and Agents Window use different project paths. Use [Grok Build setup](adapters/grok-build/README.md) to install and confirm discovery in the surface you use. The public skill folders are shared across hosts, with Codex UI metadata kept in `agents/openai.yaml`.

### Claude Code

Claude Code supports `SKILL.md` folders in personal and project skill directories. Its local personal directory is `~/.claude/skills/`; project skills use `.claude/skills/`. Local personal skills are not automatically available in Cowork or cloud sessions.

See [Claude Code setup](adapters/claude-code/README.md) and the [official skills documentation](https://code.claude.com/docs/en/skills).

### Cursor

Cursor natively discovers `SKILL.md` folders in `.cursor/skills/` and `~/.cursor/skills/`, as well as shared `.agents/skills/` locations. It also recognizes Claude and Codex skill directories for compatibility. Unsynced local user skills are not automatically available to cloud or remote workers.

The optional Cursor rule condenses the public core into a summary. See [Cursor setup](adapters/cursor/README.md) and the [official skills documentation](https://cursor.com/docs/skills).

### Gemini CLI

Gemini CLI natively discovers skills in `.gemini/skills/` and `~/.gemini/skills/`, with `.agents/skills/` aliases. Its `/skills` commands list and reload skills. Follow the CLI's installation and activation consent prompts.

The optional `GEMINI.md` adapter remains useful as a compact project context summary. See [Gemini CLI setup](adapters/gemini-cli/README.md) and the [official skills management documentation](https://geminicli.com/docs/cli/using-agent-skills/).

## Portability Boundaries

- Skill instructions are reusable, but browser checks, image generation, scripts, and external operations require suitable tools and permissions in the destination agent.
- The installer defaults to the Codex skill directory. Use `--dest` for another agent's directory; it still skips existing folders unless `--replace` is requested.
- Check discovery in your chosen agent before invoking a skill. Use the steps in its setup guide.
- Run bundled helpers from the installed skill folder. Pass the skill tree under review explicitly to the `agent-evaluation-operations` collision analyzer.
- A cross-skill reference requires the referenced skill to be installed or its documented fallback to be used. Copying only `SKILL.md` omits bundled supporting resources.
- Native discovery, successful installation, and verified execution are separate checks. Model behavior and available tools can differ between agents.

## What This Does Not Claim

- Cursor and Gemini adapters are not full one-to-one installs of all 80 skills.
- Adapter files summarize the repo's standards; they do not replace the complete `skills/` directory.
- Users should inspect any third-party skill or adapter before installing it into an agent environment.
- This is an independently maintained project.
