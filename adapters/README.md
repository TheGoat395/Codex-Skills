# Agent Setup and Optional Adapters

Codex, Grok Build, Claude Code, Cursor, and Gemini CLI can use the full `SKILL.md` folders. This directory documents native setup and includes optional compact Cursor rules and Gemini project context summaries.

## Setup Guides

| Agent | Guide Covers | Path |
|---|---|---|
| Grok Build | Native installation and discovery in Terminal UI and Agents Window. | [Grok Build](grok-build/README.md) |
| Claude Code | You want to use selected `SKILL.md` folders in Claude Code. | `adapters/claude-code/` |
| Cursor | Native skill folders and an optional rules summary. | `adapters/cursor/` |
| Gemini CLI | Native skill folders and an optional project context summary. | `adapters/gemini-cli/` |

## Adapter Philosophy

- Keep the 80-skill public core as the source of truth.
- Prefer native skill folders when you need the full instructions and supporting resources.
- Use summary adapters when a compact rules/context pack is the intended result; do not treat them as all 80 skills.
- Keep adapter files compact enough to fit normal project context.
- Prefer clear support levels over inflated compatibility claims.
- Review adapters before copying them into production projects.

## What To Install First

For most users:

1. Install a focused collection into your chosen agent's native skill directory.
2. Check skill discovery and the tools/path requirements in [COMPATIBILITY.md](../COMPATIBILITY.md).
3. Use a Cursor or Gemini summary instead when you want compact project guidance. Avoid installing duplicate summaries by default alongside equivalent native skills.
